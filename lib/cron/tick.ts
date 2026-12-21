import 'server-only';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { siteUrl } from '@/lib/env';
import { dayKey, fmtDay, fmtTime } from '@/lib/booking/time';
import { sendToCustomer } from '@/lib/notify/events';
import { createEmailSender } from '@/lib/notify/email';
import { mails } from '@/lib/notify/templates';
import { placeUrl } from '@/lib/booking/links';
import { bookingEvent, notifyStaff } from '@/lib/notify/events';
import { approvalDeadline } from '@/lib/booking/approval';
import { tgSend, telegramEnabled } from '@/lib/notify/telegram';

const VN = 7 * 3600_000;
const vnHour = (d: Date) => new Date(d.getTime() + VN).getUTCHours();
const vnWeekday = (d: Date) => new Date(d.getTime() + VN).getUTCDay();

async function getMeta(key: string) {
  const { data } = await createSupabaseAdmin().from('app_meta').select('value').eq('key', key).maybeSingle();
  return (data?.value as string | undefined) ?? null;
}
async function setMeta(key: string, value: string) {
  await createSupabaseAdmin().from('app_meta').upsert({ key, value, updated_at: new Date().toISOString() });
}

type Row = { id: string; starts_at: string; call_result: string | null; room: { id: string; name: string; address: string | null; map_url: string | null; map_lat: number | null; map_lng: number | null }; customer: { full_name: string | null; phone: string | null; email: string | null; telegram_chat_id: number | null } };
const COLS = 'id, starts_at, call_result, room:rooms(id, name, address, map_url, map_lat, map_lng), customer:customers(full_name, phone, email, telegram_chat_id)';

/**
 * Một lượt việc tự động. Chạy lại nhiều lần không gửi trùng (đánh dấu đã gửi trong cơ sở dữ liệu).
 * Nên chạy mỗi 5 phút (Supabase pg_cron); Vercel miễn phí chạy 1 lần/ngày lúc 08:00.
 */
export async function runTick(now: Date) {
  const db = createSupabaseAdmin();
  const out: Record<string, unknown> = {};
  // Lỗi của từng bước: có lỗi thì /api/cron/tick trả 500 để pg_net và lượt kiểm tra sáng thấy được.
  const errors: string[] = [];
  const fail = (step: string, e: { message: string } | null) => { if (e) { errors.push(`${step}: ${e.message}`); console.error('[cron]', step, e.message); } };

  // 1) Nhả giữ chỗ, tự ghi vắng mặt, xoá dữ liệu cũ (trong cơ sở dữ liệu).
  const m = await db.rpc('run_maintenance', { p_now: now.toISOString() });
  fail('maintenance', m.error);
  out.maintenance = m.error ? m.error.message : m.data;

  // 2) Nhắc quản lý gọi khách trước giờ xem ~1 giờ (QL-12).
  const { data: toCall, error: callErr } = await db.from('bookings').select(COLS).in('status', ['confirmed', 'room_held']).is('staff_reminded_at', null)
    .gt('starts_at', now.toISOString()).lte('starts_at', new Date(now.getTime() + 75 * 60_000).toISOString());
  fail('call_reminders', callErr);
  let called = 0;
  for (const b of (toCall ?? []) as unknown as Row[]) {
    if (b.call_result !== 'confirmed') {
      await notifyStaff(b.room.id, `📞 Gọi nhắc khách: ${b.customer.full_name ?? 'Khách'}${b.customer.phone ? ` · ${b.customer.phone}` : ''}\n${b.room.name} · ${fmtTime(new Date(b.starts_at))}`,
        `${siteUrl()}/quan-ly/lich-hen/${b.id}`, 'Ghi kết quả gọi');
      called++;
    }
    await db.from('bookings').update({ staff_reminded_at: now.toISOString() }).eq('id', b.id);
  }
  out.call_reminders = called;

  // 3) Email nhắc lịch cho khách (trong vòng 18 giờ tới, không nhắc lịch vừa đặt dưới 2 giờ).
  const { data: toRemind, error: remindErr } = await db.from('bookings').select(COLS).in('status', ['confirmed', 'room_held']).is('customer_reminded_at', null)
    .gt('starts_at', new Date(now.getTime() + 60 * 60_000).toISOString()).lte('starts_at', new Date(now.getTime() + 18 * 3600_000).toISOString())
    .lte('created_at', new Date(now.getTime() - 2 * 3600_000).toISOString()).limit(50);
  fail('customer_reminders', remindErr);
  let reminded = 0;
  const mailer = createEmailSender();
  for (const b of (toRemind ?? []) as unknown as Row[]) {
    if (b.customer.email || b.customer.telegram_chat_id) {
      const d = new Date(b.starts_at);
      const mm = mails.reminder({ room: b.room.name, when: `${fmtTime(d)}, ${fmtDay(d)}`, address: b.room.address, url: `${siteUrl()}/lich-hen/${b.id}`, mapUrl: placeUrl(b.room) ?? undefined });
      if (await sendToCustomer(b.customer, mm, `${siteUrl()}/lich-hen/${b.id}`)) reminded++;
    }
    await db.from('bookings').update({ customer_reminded_at: now.toISOString() }).eq('id', b.id);
  }
  out.customer_reminders = reminded;

  // 3b) Lịch chờ chủ nhà xác nhận (BR-26): nhắc trước hạn 1 giờ; quá hạn thì tự huỷ và báo khách.
  const { data: pending, error: pendErr } = await db.from('bookings').select('id, created_at, starts_at, approval_reminded_at, room:rooms(id, name), customer:customers(full_name, phone)')
    .eq('needs_owner_approval', true).in('status', ['confirmed', 'room_held']).gt('starts_at', now.toISOString()).limit(100);
  fail('approvals', pendErr);
  let timedOut = 0, approvalReminders = 0;
  for (const b of (pendErr ? [] : pending ?? []) as unknown as { id: string; created_at: string; starts_at: string; approval_reminded_at: string | null; room: { id: string; name: string }; customer: { full_name: string | null; phone: string | null } }[]) {
    const dl = approvalDeadline(new Date(b.created_at), new Date(b.starts_at));
    if (now >= dl) {
      const { data: done } = await db.from('bookings').update({ status: 'cancelled', cancelled_by: 'system', cancel_reason: 'Chủ nhà chưa xác nhận kịp' })
        .eq('id', b.id).eq('needs_owner_approval', true).in('status', ['confirmed', 'room_held']).select('id');
      if (done?.length) { timedOut++; await bookingEvent(b.id, 'approval_timeout'); }
    } else if (!b.approval_reminded_at && dl.getTime() - now.getTime() <= 60 * 60_000) {
      await notifyStaff(b.room.id, `⏰ Còn dưới 1 giờ để xác nhận lịch của khách từng vắng mặt: ${b.customer.full_name ?? 'Khách'}${b.customer.phone ? ` · ${b.customer.phone}` : ''}\n${b.room.name} · ${fmtTime(new Date(b.starts_at))} ${fmtDay(new Date(b.starts_at))}\nHạn: ${fmtTime(dl)} — quá hạn lịch tự huỷ.`, `${siteUrl()}/quan-ly/lich-hen/${b.id}`, 'Xác nhận ngay');
      await db.from('bookings').update({ approval_reminded_at: now.toISOString() }).eq('id', b.id);
      approvalReminders++;
    }
  }
  out.approval_timeouts = timedOut; out.approval_reminders = approvalReminders;

  // 4) Buổi sáng (07–10 giờ): tóm tắt lịch hôm nay cho quản lý, mỗi ngày một lần.
  const today = dayKey(now);
  if (telegramEnabled() && vnHour(now) >= 7 && vnHour(now) < 10 && (await getMeta('last_daily_digest')) !== today) {
    const end = new Date(Date.UTC(+today.slice(0, 4), +today.slice(5, 7) - 1, +today.slice(8, 10) + 1) - VN);
    const { data: todays } = await db.from('bookings').select(COLS).in('status', ['confirmed', 'room_held']).gte('starts_at', now.toISOString()).lt('starts_at', end.toISOString()).order('starts_at');
    const byRoom = new Map<string, Row[]>();
    for (const b of (todays ?? []) as unknown as Row[]) byRoom.set(b.room.id, [...(byRoom.get(b.room.id) ?? []), b]);
    for (const [roomId, list] of byRoom) {
      await notifyStaff(roomId, `☀️ Hôm nay ${list[0].room.name} có ${list.length} lịch xem:\n` + list.map((b) => `• ${fmtTime(new Date(b.starts_at))} ${b.customer.full_name ?? 'Khách'}`).join('\n'), `${siteUrl()}/quan-ly`, 'Mở việc cần làm');
    }
    await setMeta('last_daily_digest', today);
    out.daily_digest = byRoom.size;
  }

  // 5) Thứ Bảy: nhắc cập nhật lịch rảnh tuần sau (BR, quyết định "nhắc vào thứ Bảy").
  if (telegramEnabled() && vnWeekday(now) === 6 && vnHour(now) >= 8 && (await getMeta('last_weekly_reminder')) !== today) {
    const from = now.toISOString(); const to = new Date(now.getTime() + 8 * 86400_000).toISOString();
    const [{ data: rooms }, { data: slots }, { data: staff }, { data: links }] = await Promise.all([
      db.from('rooms').select('id, name').eq('link_enabled', true).not('status', 'in', '(da_thue,dang_sua)'),
      db.from('availability_slots').select('room_id').gte('starts_at', from).lt('starts_at', to).eq('active', true),
      db.from('staff').select('id, role, can_edit_availability, telegram_chat_id').eq('active', true).not('telegram_chat_id', 'is', null),
      db.from('staff_rooms').select('staff_id, room_id'),
    ]);
    const count = new Map<string, number>();
    for (const s of slots ?? []) count.set(s.room_id as string, (count.get(s.room_id as string) ?? 0) + 1);
    for (const st of staff ?? []) {
      if (st.role !== 'owner' && !st.can_edit_availability) continue;
      const mine = (rooms ?? []).filter((r) => st.role === 'owner' || (links ?? []).some((l) => l.staff_id === st.id && l.room_id === r.id));
      if (!mine.length) continue;
      const lines = mine.map((r) => `• ${r.name}: ${count.get(r.id) ?? 0} giờ trống tuần tới`);
      await tgSend(Number(st.telegram_chat_id), `🗓 Thứ Bảy rồi — cập nhật lịch rảnh tuần sau nhé:\n${lines.join('\n')}`, { url: `${siteUrl()}/quan-ly/phong`, urlLabel: 'Sửa lịch rảnh' }).catch((e) => console.error('[cron] nhắc thứ Bảy', e));
    }
    await setMeta('last_weekly_reminder', today);
    out.weekly_reminder = true;
  }

  if (errors.length) out.errors = errors;
  await setMeta('last_cron_tick', now.toISOString());
  await setMeta('last_cron_result', JSON.stringify(out).slice(0, 1000));
  return out;
}

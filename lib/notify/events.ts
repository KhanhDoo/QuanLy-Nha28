import 'server-only';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { siteUrl } from '@/lib/env';
import { fmtDateTime, fmtDay, fmtIsoDate, fmtTime } from '@/lib/booking/time';
import { approvalDeadline } from '@/lib/booking/approval';
import { createEmailSender } from './email';
import { mails, type BookingInfo, type Mail } from './templates';
import { boldFirstLine, tgSend, telegramEnabled, threadRef } from './telegram';
import { googleCalendarUrl, placeUrl } from '@/lib/booking/links';

interface BookingRow {
  id: string; status: string; starts_at: string; created_at: string; needs_owner_approval: boolean; cancel_reason: string | null; note: string | null;
  source: string; call_attempts: number;
  room: { id: string; name: string; address: string | null; slug: string; map_url: string | null; map_lat: number | null; map_lng: number | null };
  customer: { id: string; full_name: string | null; phone: string | null; email: string | null; no_show_count: number; telegram_chat_id: number | null };
}

async function loadBooking(id: string): Promise<BookingRow | null> {
  const { data } = await createSupabaseAdmin().from('bookings')
    .select('id,status,starts_at,created_at,needs_owner_approval,cancel_reason,note,source,call_attempts,room:rooms(id,name,address,slug,map_url,map_lat,map_lng),customer:customers(id,full_name,phone,email,no_show_count,telegram_chat_id)')
    .eq('id', id).maybeSingle();
  return (data as unknown as BookingRow) ?? null;
}

const when = (iso: string) => { const d = new Date(iso); return `${fmtTime(d)}, ${fmtDay(d)}`; };
const info = (b: BookingRow): BookingInfo => {
  const start = new Date(b.starts_at);
  return {
    room: b.room.name, when: when(b.starts_at), address: b.room.address, url: `${siteUrl()}/lich-hen/${b.id}`,
    calendarUrl: googleCalendarUrl({ title: `Xem ${b.room.name} · Nhà 28`, start, end: new Date(start.getTime() + 3600_000), location: b.room.address, details: `Đổi hoặc huỷ: ${siteUrl()}/lich-hen/${b.id}` }),
    mapUrl: placeUrl(b.room) ?? undefined,
  };
};

/** Chat Telegram của chủ nhà và quản lý được giao phòng này (đã kết nối Telegram). */
export async function staffChatsForRoom(roomId: string | null): Promise<number[]> {
  return [...new Set((await staffForRoom(roomId)).filter((s) => s.telegram_chat_id).map((s) => Number(s.telegram_chat_id)))];
}

interface StaffTarget { id: string; role: string; email: string; telegram_chat_id: number | null }

/** Chủ nhà + quản lý được giao phòng (đang có quyền). */
async function staffForRoom(roomId: string | null): Promise<StaffTarget[]> {
  const db = createSupabaseAdmin();
  const { data: staff } = await db.from('staff').select('id, role, email, telegram_chat_id').eq('active', true);
  if (!staff?.length) return [];
  const managers = staff.filter((s) => s.role !== 'owner').map((s) => s.id);
  let assigned = new Set<string>();
  if (roomId && managers.length) {
    const { data } = await db.from('staff_rooms').select('staff_id').eq('room_id', roomId).in('staff_id', managers);
    assigned = new Set((data ?? []).map((r) => r.staff_id as string));
  }
  return (staff as StaffTarget[]).filter((s) => s.role === 'owner' || assigned.has(s.id));
}

/** Lỗi Telegram vĩnh viễn: người nhận đã chặn bot / xoá cuộc trò chuyện / tài khoản bị xoá. */
const PERMANENT = /blocked by the user|chat not found|user is deactivated|bot was kicked|Forbidden/i;

/**
 * Báo quản lý qua Telegram. Không ai bị bỏ lỡ: người chưa kết nối Telegram, hoặc Telegram từ chối gửi
 * (đã chặn bot…), sẽ nhận EMAIL cùng nội dung; kết nối hỏng được tự ngắt để trang quản lý cảnh báo.
 */
export async function notifyStaff(roomId: string | null, text: string, url?: string, urlLabel = 'Mở trên web') {
  const targets = await staffForRoom(roomId);
  const db = createSupabaseAdmin();
  const mailer = createEmailSender();
  const emailFallback = async (t: StaffTarget, why: string) => {
    const body = `${text}\n\n${url ? `${urlLabel}: ${url}\n\n` : ''}(${why})`;
    await mailer.send({ to: t.email, subject: `Nhà 28 · ${text.split('\n')[0].replace(/^[^\p{L}\d]+/u, '').slice(0, 80)}`, text: body })
      .catch((e) => console.error('[thông báo] email thay thế lỗi', e));
  };
  // Một tài khoản Telegram gắn nhiều tài khoản (chủ nhà kiêm quản lý): chỉ gửi một lần.
  const seen = new Set<number>();
  const unique = targets.filter((t) => { if (!t.telegram_chat_id) return true; const c = Number(t.telegram_chat_id); if (seen.has(c)) return false; seen.add(c); return true; });
  const seenEmail = new Set<string>();
  await Promise.all(unique.map(async (t) => {
    if (!telegramEnabled()) return; // chưa cài bot: không gửi email hàng loạt cho mọi việc nhỏ
    if (!t.telegram_chat_id && seenEmail.has(t.email)) return;
    seenEmail.add(t.email);
    if (!t.telegram_chat_id) return emailFallback(t, 'Bạn chưa kết nối Telegram — vào trang quản lý → Khác → Kết nối Telegram để nhận thông báo nhanh hơn.');
    try {
      await tgSend(Number(t.telegram_chat_id), boldFirstLine(text), { url, urlLabel, html: true });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      console.error('[telegram]', t.id, msg);
      if (PERMANENT.test(msg)) {
        await db.from('staff').update({ telegram_chat_id: null }).eq('telegram_chat_id', Number(t.telegram_chat_id)); // gỡ mọi tài khoản gắn chat hỏng
        await db.from('audit_log').insert({ actor_staff_id: null, action: 'telegram_lost', entity: 'staff', entity_id: t.id, detail: { reason: msg.slice(0, 200) } });
      }
      await emailFallback(t, 'Telegram không gửi được (có thể bạn đã chặn hoặc xoá cuộc trò chuyện với bot). Vào trang quản lý → Khác → Kết nối Telegram để kết nối lại.');
    }
  }));
}

/** Báo khách: email (nếu có) và Telegram (khách đăng nhập bằng Telegram). */
export async function sendToCustomer(c: { email: string | null; telegram_chat_id?: number | null }, m: Mail, url?: string, urlLabel = 'Mở lịch hẹn') {
  const jobs: Promise<unknown>[] = [];
  if (c.email) jobs.push(createEmailSender().send({ to: c.email, subject: m.subject, text: m.text, html: m.html }));
  if (c.telegram_chat_id && telegramEnabled()) {
    // Telegram: bản rút gọn (tiêu đề đậm, phòng, giờ); chi tiết nằm sau nút bên dưới tin.
    jobs.push(m.tg ? tgSend(c.telegram_chat_id, m.tg, { ...(url ? { url, urlLabel } : {}), html: true }) : tgSend(c.telegram_chat_id, `${m.subject}\n\n${m.text}`, url ? { url, urlLabel } : {}));
  }
  const res = await Promise.allSettled(jobs);
  res.forEach((r) => { if (r.status === 'rejected') console.error('[báo khách]', r.reason); });
  return res.some((r) => r.status === 'fulfilled');
}

async function emailCustomer(b: BookingRow, m: Mail) {
  await sendToCustomer(b.customer, m, `${siteUrl()}/lich-hen/${b.id}`);
}

export type BookingEvent = 'approval_timeout' | 'confirmed' | 'rescheduled' | 'cancelled_by_customer' | 'cancelled_by_staff' | 'approved' | 'booked_by_staff' | 'held' | 'restored';

/** Báo cho khách (email) và quản lý (Telegram) khi lịch thay đổi. */
export async function bookingEvent(bookingId: string, ev: BookingEvent) {
  const b = await loadBooking(bookingId);
  if (!b) return;
  const i = info(b);
  const who = `${b.customer.full_name ?? 'Khách'}${b.customer.phone ? ` · ${b.customer.phone}` : ''}`;
  const staffUrl = `${siteUrl()}/quan-ly/lich-hen/${b.id}`;
  const tasks: Promise<unknown>[] = [];
  switch (ev) {
    case 'confirmed':
      tasks.push(emailCustomer(b, mails.confirmed(i, b.needs_owner_approval, fmtDateTime(approvalDeadline(new Date(b.created_at), new Date(b.starts_at))))));
      tasks.push(notifyStaff(b.room.id, `🗓 Lịch mới: ${b.room.name}\n${i.when}\n${who}${b.note ? `\nGhi chú: ${b.note}` : ''}` +
        (b.needs_owner_approval ? `\n⚠️ Khách từng vắng mặt ${b.customer.no_show_count} lần — cần chủ nhà xác nhận trước ${fmtDateTime(approvalDeadline(new Date(b.created_at), new Date(b.starts_at)))}, quá hạn lịch tự huỷ.` : ''), staffUrl));
      break;
    case 'booked_by_staff':
      tasks.push(emailCustomer(b, mails.bookedByStaff(i)));
      tasks.push(notifyStaff(b.room.id, `🗓 Lịch đặt giúp: ${b.room.name}\n${i.when}\n${who}`, staffUrl));
      break;
    case 'rescheduled':
      tasks.push(emailCustomer(b, mails.rescheduled(i, b.needs_owner_approval)));
      tasks.push(notifyStaff(b.room.id, `🔁 Khách đổi lịch: ${b.room.name}\nGiờ mới: ${i.when}\n${who}` +
        (b.needs_owner_approval ? `\n⚠️ Khách từng vắng mặt ${b.customer.no_show_count} lần — cần chủ nhà xác nhận.` : ''), staffUrl));
      break;
    case 'cancelled_by_customer':
      tasks.push(emailCustomer(b, mails.cancelledByCustomer(i)));
      tasks.push(notifyStaff(b.room.id, `✖️ Khách huỷ lịch: ${b.room.name}\n${i.when}\n${who}${b.cancel_reason ? `\nLý do: ${b.cancel_reason}` : ''}`, staffUrl));
      break;
    case 'cancelled_by_staff':
      tasks.push(emailCustomer(b, mails.cancelledByStaff(i, b.cancel_reason ?? 'Quản lý huỷ')));
      break;
    case 'approved':
      tasks.push(emailCustomer(b, mails.approved(i)));
      break;
    case 'approval_timeout':
      tasks.push(emailCustomer(b, mails.approvalTimeout({ ...i, url: `${siteUrl()}/p/${b.room.slug}/chon-gio` })));
      tasks.push(notifyStaff(b.room.id, `⌛ Hết hạn xác nhận — lịch đã tự huỷ: ${b.room.name}\n${i.when}\n${who}`, staffUrl));
      break;
    case 'held': {
      const { data: r } = await createSupabaseAdmin().from('rooms').select('held_until').eq('id', b.room.id).maybeSingle();
      tasks.push(emailCustomer(b, mails.held(i, fmtIsoDate(r?.held_until as string | null) || 'ngày chủ nhà đặt')));
      break;
    }
    case 'restored':
      tasks.push(emailCustomer(b, mails.restored(i)));
      break;
  }
  await Promise.all(tasks.map((t) => t.catch((e) => console.error('[thông báo]', ev, e))));
}

/** Tin nhắn khách gửi từ web → chuyển vào Telegram của quản lý. Trả lời tin đó trên Telegram là nhắn lại khách. */
export async function forwardCustomerMessage(customerId: string, roomId: string | null, body: string) {
  const db = createSupabaseAdmin();
  const [{ data: c }, { data: r }] = await Promise.all([
    db.from('customers').select('full_name, phone').eq('id', customerId).maybeSingle(),
    roomId ? db.from('rooms').select('name').eq('id', roomId).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const head = `💬 ${c?.full_name ?? 'Khách'}${c?.phone ? ` · ${c.phone}` : ''}${r?.name ? ` · ${r.name}` : ''}`;
  await notifyStaff(roomId, `${head}\n\n${body}\n\n↩️ Trả lời tin này để nhắn lại khách.\n${threadRef(customerId, roomId)}`,
    `${siteUrl()}/quan-ly/tin-nhan/${customerId}${roomId ? `?phong=${roomId}` : ''}`, 'Mở cuộc trò chuyện');
}

/** Quản lý trả lời (web hoặc Telegram) → email báo khách có tin mới. */
export async function emailCustomerNewMessage(customerId: string, roomId: string | null, body: string) {
  const db = createSupabaseAdmin();
  const [{ data: c }, { data: r }] = await Promise.all([
    db.from('customers').select('email, telegram_chat_id').eq('id', customerId).maybeSingle(),
    roomId ? db.from('rooms').select('name, slug').eq('id', roomId).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  if (!c) return;
  const url = r?.slug ? `${siteUrl()}/p/${r.slug}/nhan-tin` : `${siteUrl()}/lich-hen`;
  await sendToCustomer(c, mails.newMessage(r?.name ?? 'Nhà 28', body, url), url, 'Mở tin nhắn');
}

/** Đổi trạng thái phòng làm huỷ / tạm hoãn lịch: Telegram cho quản lý danh sách khách cần báo (ai có / không có email). */
export async function notifyAffected(roomId: string, bookingIds: string[], status: string) {
  const db = createSupabaseAdmin();
  const [{ data: room }, { data: rows }] = await Promise.all([
    db.from('rooms').select('name').eq('id', roomId).maybeSingle(),
    db.from('bookings').select('starts_at, customer:customers(full_name, phone, email, telegram_chat_id)').in('id', bookingIds).order('starts_at'),
  ]);
  const what = status === 'da_thue' ? 'đã cho thuê — lịch bị huỷ' : status === 'dang_sua' ? 'tạm ngừng sửa chữa — lịch bị huỷ' : 'đang được giữ — lịch tạm hoãn';
  const lines = ((rows ?? []) as unknown as { starts_at: string; customer: { full_name: string | null; phone: string | null; email: string | null; telegram_chat_id: number | null } }[])
    .map((b) => `• ${when(b.starts_at)} — ${b.customer.full_name ?? 'Khách'}${b.customer.phone ? ` · ${b.customer.phone}` : ''}${b.customer.email || b.customer.telegram_chat_id ? ` (đã báo qua ${[b.customer.email && 'email', b.customer.telegram_chat_id && 'Telegram'].filter(Boolean).join(' + ')})` : ' ⚠️ chưa có email/Telegram, cần gọi'}`);
  await notifyStaff(roomId, `📣 ${room?.name ?? 'Phòng'} ${what}. Cần báo ${lines.length} khách:\n${lines.join('\n')}`, `${siteUrl()}/quan-ly`, 'Mở Việc cần làm');
}

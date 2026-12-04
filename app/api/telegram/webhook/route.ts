import { timingSafeEqual } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { inBackground } from '@/lib/notify/background';
import { emailCustomerNewMessage } from '@/lib/notify/events';
import { parseThreadRef, tgCall, tgSend } from '@/lib/notify/telegram';
import { maskPhone, toE164, toLocal } from '@/lib/phone';
import { siteUrl } from '@/lib/env';

export const dynamic = 'force-dynamic';

interface TgMessage {
  message_id: number; chat: { id: number; type: string }; from?: { id: number }; text?: string; reply_to_message?: { text?: string };
  contact?: { phone_number: string; user_id?: number };
}

const SITE_BACK = 'Quay lại trình duyệt (trang Nhà 28 đang mở) — bạn sẽ được đăng nhập tự động.';

/** Khách bấm "Chia sẻ số điện thoại": chỉ nhận số của chính tài khoản Telegram đó (Telegram đã xác minh). */
async function handleContact(msg: TgMessage) {
  const db = createSupabaseAdmin();
  const chatId = msg.chat.id;
  const done = { reply_markup: { remove_keyboard: true } };
  if (!msg.contact || !msg.from || msg.contact.user_id !== msg.from.id) {
    await tgCall('sendMessage', { chat_id: chatId, text: 'Vui lòng bấm nút "📱 Chia sẻ số điện thoại" bên dưới để gửi số của chính bạn (không gửi danh bạ người khác).' });
    return;
  }
  const { data: row } = await db.from('customer_tg_logins').select('token').eq('chat_id', chatId).is('verified_at', null).is('used_at', null)
    .gt('expires_at', new Date().toISOString()).order('created_at', { ascending: false }).limit(1).maybeSingle();
  if (!row) {
    await tgCall('sendMessage', { chat_id: chatId, text: 'Không có yêu cầu đăng nhập nào đang chờ (yêu cầu chỉ có hiệu lực 10 phút). Vào trang Nhà 28 → Đăng nhập → Tiếp tục với Telegram.', ...done });
    return;
  }
  const e164 = toE164(msg.contact.phone_number.replace(/^(?!\+)(84)/, '+$1'));
  if (!e164) {
    await tgCall('sendMessage', { chat_id: chatId, text: 'Hiện chỉ hỗ trợ số di động Việt Nam (+84). Vui lòng đăng nhập bằng Google trên trang web.', ...done });
    return;
  }
  const local = toLocal(e164)!;
  await db.from('customer_tg_logins').update({ phone: local, tg_user_id: msg.from.id, verified_at: new Date().toISOString() }).eq('token', row.token);
  await tgCall('sendMessage', { chat_id: chatId, text: `✅ Đã xác nhận số ${maskPhone(local)}.\n\n${SITE_BACK}\n\nNhà 28 sẽ nhắc lịch xem phòng của bạn tại đây.`, ...done });
}

const sameSecret = (a: string | null, b: string | undefined) => {
  if (!a || !b) return false;
  const x = Buffer.from(a); const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/**
 * Telegram gửi tin nhắn tới bot về đây (D-05).
 * - "/start <mã>": gắn chat Telegram với tài khoản quản lý (mã tạo ở Khác → Kết nối Telegram, hết hạn 15 phút).
 * - Trả lời (reply) một tin khách chuyển tới: gửi lại cho khách trên web + email báo khách.
 */
export async function POST(req: NextRequest) {
  if (!sameSecret(req.headers.get('x-telegram-bot-api-secret-token'), process.env.TELEGRAM_WEBHOOK_SECRET)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const update = (await req.json().catch(() => null)) as { message?: TgMessage } | null;
  const msg = update?.message;
  if (msg?.contact && msg.chat.type === 'private') { await handleContact(msg); return NextResponse.json({ ok: true }); }
  if (!msg?.text || msg.chat.type !== 'private') return NextResponse.json({ ok: true });
  const db = createSupabaseAdmin();
  const chatId = msg.chat.id;
  const text = msg.text.trim();

  const start = /^\/start(?:\s+([A-Za-z0-9_-]{6,40}))?$/.exec(text);
  if (start) {
    const code = start[1];
    if (!code) { await tgSend(chatId, 'Chào bạn! Đây là bot của Nhà 28.\n• Khách thuê: vào trang Nhà 28 → Đăng nhập → Tiếp tục với Telegram.\n• Quản lý: trang quản lý → Khác → Kết nối Telegram.'); return NextResponse.json({ ok: true }); }
    if (code.startsWith('kl_')) {
      // Khách đăng nhập: xin chia sẻ số điện thoại.
      const token = code.slice(3);
      const { data: row } = await db.from('customer_tg_logins').select('token, expires_at, used_at').eq('token', token).maybeSingle();
      if (!row || row.used_at || new Date(row.expires_at as string) < new Date()) {
        await tgSend(chatId, 'Liên kết đăng nhập đã hết hạn hoặc đã dùng. Quay lại trang Nhà 28 và bấm "Tiếp tục với Telegram" lần nữa.');
        return NextResponse.json({ ok: true });
      }
      await db.from('customer_tg_logins').update({ chat_id: chatId, tg_user_id: msg.from?.id ?? null }).eq('token', token);
      await tgCall('sendMessage', {
        chat_id: chatId,
        text: 'Chào bạn 👋 Để đăng nhập Nhà 28, bấm nút bên dưới để chia sẻ số điện thoại của bạn.\n\nQuản lý dùng số này để gọi hoặc nhắn Zalo nhắc lịch xem phòng.',
        reply_markup: { keyboard: [[{ text: '📱 Chia sẻ số điện thoại', request_contact: true }]], resize_keyboard: true, one_time_keyboard: true },
      });
      return NextResponse.json({ ok: true });
    }
    const { data: s } = await db.from('staff').select('id, full_name, active, telegram_link_expires').eq('telegram_link_code', code).maybeSingle();
    if (!s || !s.active || !s.telegram_link_expires || new Date(s.telegram_link_expires) < new Date()) {
      await tgSend(chatId, 'Mã kết nối không đúng hoặc đã hết hạn. Vào trang quản lý → Khác → Kết nối Telegram để lấy mã mới.');
      return NextResponse.json({ ok: true });
    }
    // Một tài khoản Telegram có thể gắn nhiều tài khoản quản lý (ví dụ chủ nhà kiêm quản lý); thông báo không bị gửi trùng.
    await db.from('staff').update({ telegram_chat_id: chatId, telegram_link_code: null, telegram_link_expires: null }).eq('id', s.id);
    await db.from('audit_log').insert({ actor_staff_id: s.id, action: 'telegram_linked', entity: 'staff', entity_id: s.id });
    await tgSend(chatId, `✅ Đã kết nối${s.full_name ? `, ${s.full_name}` : ''}! Bạn sẽ nhận báo lịch mới, lịch huỷ, nhắc gọi khách và tin nhắn của khách tại đây.\n\nMuốn trả lời khách: bấm giữ tin nhắn → Reply.`,
      { url: `${siteUrl()}/quan-ly/tai-khoan?ok=${encodeURIComponent('Đã kết nối Telegram')}`, urlLabel: '↩ Quay lại trang quản lý' });
    return NextResponse.json({ ok: true });
  }

  // Nhiều tài khoản cùng gắn chat này: ưu tiên chủ nhà, rồi tài khoản đang có quyền.
  const { data: linked } = await db.from('staff').select('id, active, role').eq('telegram_chat_id', chatId).eq('active', true);
  const staff = (linked ?? []).sort((a, b) => (a.role === 'owner' ? -1 : 0) - (b.role === 'owner' ? -1 : 0))[0];
  if (!staff?.active) {
    const { data: cust } = await db.from('customers').select('id').eq('telegram_chat_id', chatId).limit(1).maybeSingle();
    await tgSend(chatId, cust
      ? 'Bot chỉ dùng để gửi thông báo lịch xem phòng. Muốn nhắn quản lý, mở trang Nhà 28 → Lịch hẹn → Nhắn tin.'
      : 'Chat này chưa gắn với tài khoản nào. Khách thuê: vào trang Nhà 28 → Đăng nhập → Tiếp tục với Telegram.',
      cust ? { url: `${siteUrl()}/lich-hen`, urlLabel: 'Mở lịch hẹn' } : {});
    return NextResponse.json({ ok: true });
  }

  const ref = parseThreadRef(msg.reply_to_message?.text);
  if (!ref) { await tgSend(chatId, 'Để nhắn lại khách, hãy bấm giữ tin nhắn của khách → Reply rồi gõ nội dung.'); return NextResponse.json({ ok: true }); }

  if (ref.roomId) {
    if (staff.role !== 'owner') {
      const { data: link } = await db.from('staff_rooms').select('room_id').in('staff_id', (linked ?? []).map((x) => x.id)).eq('room_id', ref.roomId).limit(1).maybeSingle();
      if (!link) { await tgSend(chatId, 'Bạn không được giao phòng này.'); return NextResponse.json({ ok: true }); }
    }
  }
  const body = text.slice(0, 2000);
  const { error } = await db.from('messages').insert({ customer_id: ref.customerId, room_id: ref.roomId, direction: 'staff', body, staff_id: staff.id, telegram_message_id: msg.message_id });
  if (error) { await tgSend(chatId, 'Không gửi được, thử lại sau.'); return NextResponse.json({ ok: true }); }
  let rq = db.from('messages').update({ read_at: new Date().toISOString() }).eq('customer_id', ref.customerId).eq('direction', 'customer').is('read_at', null);
  rq = ref.roomId ? rq.eq('room_id', ref.roomId) : rq.is('room_id', null);
  await rq;
  inBackground('email tin nhắn', () => emailCustomerNewMessage(ref.customerId, ref.roomId, body));
  await tgSend(chatId, '✓ Đã gửi cho khách.');
  return NextResponse.json({ ok: true });
}

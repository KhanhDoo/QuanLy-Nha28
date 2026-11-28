'use server';

import { redirect } from 'next/navigation';
import { createSupabaseServer } from '@/lib/supabase/server';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { siteUrl } from '@/lib/env';
import { requireCustomer } from '@/lib/auth/customer';
import { safeNextPath } from '@/lib/safe-redirect';
import { bookingErrorCode, bookingErrorMessage } from '@/lib/booking/errors';
import { fmtDay, fmtTime } from '@/lib/booking/time';
import { createEmailSender } from '@/lib/notify/email';

export type FormState = { error?: string };

const PHONE_RE = /^(\+84|0)[0-9]{9,10}$/;
const normPhone = (s: string) => s.replace(/[\s.-]/g, '');

/** Khách đăng nhập Google (D-02). */
export async function customerSignIn(form: FormData) {
  const next = safeNextPath(String(form.get('next') ?? ''), '/lich-hen');
  const supabase = createSupabaseServer();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${siteUrl()}/auth/callback?next=${encodeURIComponent(next)}`, queryParams: { prompt: 'select_account' } },
  });
  if (error || !data.url) redirect(`/dang-nhap?next=${encodeURIComponent(next)}&loi=google`);
  redirect(data.url);
}

export async function customerSignOut() {
  await createSupabaseServer().auth.signOut();
  redirect('/');
}

/** Lưu họ tên và số điện thoại liên hệ (bản demo chưa xác thực số). */
export async function saveContact(_prev: FormState, form: FormData): Promise<FormState> {
  const next = safeNextPath(String(form.get('next') ?? ''), '/lich-hen');
  const c = await requireCustomer(next, { needPhone: false });
  const name = String(form.get('full_name') ?? '').trim();
  const phone = normPhone(String(form.get('phone') ?? ''));
  if (!name) return { error: bookingErrorMessage('NAME_REQUIRED') };
  if (!PHONE_RE.test(phone)) return { error: bookingErrorMessage('PHONE_INVALID') };
  await createSupabaseAdmin().from('customers').update({ full_name: name, phone }).eq('id', c.id);
  redirect(next);
}

/** Bấm chọn một giờ: giữ chỗ 15 phút (BR-09). */
export async function holdSlot(form: FormData) {
  const slug = String(form.get('slug'));
  const slotId = String(form.get('slot_id'));
  const day = String(form.get('ngay') ?? '');
  const back = `/p/${encodeURIComponent(slug)}/chon-gio${day ? `?ngay=${day}` : ''}`;
  const c = await requireCustomer(back);
  const { data, error } = await createSupabaseAdmin().rpc('hold_slot', { p_customer: c.id, p_slot: slotId });
  if (error) redirect(`${back}${day ? '&' : '?'}loi=${bookingErrorCode(error.message)}`);
  redirect(`/dat-lich/${data}`);
}

/** Bấm "Đặt lịch": chốt lịch (BR-17) và gửi email cho khách. */
export async function confirmBooking(_prev: FormState, form: FormData): Promise<FormState> {
  const id = String(form.get('booking_id'));
  const c = await requireCustomer(`/dat-lich/${id}`);
  const db = createSupabaseAdmin();
  const { data, error } = await db.rpc('confirm_booking', {
    p_booking: id, p_customer: c.id,
    p_full_name: String(form.get('full_name') ?? ''),
    p_phone: normPhone(String(form.get('phone') ?? '')),
    p_note: String(form.get('note') ?? ''),
  });
  if (error) {
    const code = bookingErrorCode(error.message);
    if (code === 'HOLD_EXPIRED') redirect(`/dat-lich/${id}?loi=HOLD_EXPIRED`);
    return { error: bookingErrorMessage(code) };
  }
  const b = data as { starts_at: string; room_id: string };
  const { data: room } = await db.from('rooms').select('name, address').eq('id', b.room_id).single();
  if (c.email && room) {
    const start = new Date(b.starts_at);
    try {
      await createEmailSender().send({
        to: c.email,
        subject: `Đã đặt lịch xem ${room.name} · ${fmtTime(start)} ${fmtDay(start)}`,
        text: `Lịch xem phòng của bạn đã được chốt.\n\nPhòng: ${room.name}\nThời gian: ${fmtTime(start)}, ${fmtDay(start)} (60 phút)\n` +
          `${room.address ? `Địa chỉ: ${room.address}\n` : ''}\nXem, đổi hoặc huỷ lịch: ${siteUrl()}/lich-hen/${id}\n\n` +
          'Quản lý sẽ gọi nhắc bạn trước 1 giờ. Đổi hoặc huỷ trước 2 giờ để không bị tính vắng mặt.',
      });
    } catch (e) {
      console.error('Không gửi được email xác nhận', e); // lịch vẫn được chốt
    }
  }
  redirect(`/dat-lich/${id}/thanh-cong`);
}

/** Huỷ lịch (BR-21, BR-23). */
export async function cancelBooking(_prev: FormState, form: FormData): Promise<FormState> {
  const id = String(form.get('booking_id'));
  const c = await requireCustomer(`/lich-hen/${id}`);
  const reason = String(form.get('reason') ?? '') + (form.get('reason_note') ? ` · ${String(form.get('reason_note')).slice(0, 300)}` : '');
  const { error } = await createSupabaseAdmin().rpc('cancel_booking', { p_booking: id, p_customer: c.id, p_reason: reason });
  if (error) return { error: bookingErrorMessage(bookingErrorCode(error.message)) };
  redirect(`/lich-hen/${id}?da-huy=1`);
}

/** Đổi lịch sang giờ khác (BR-20, BR-24). */
export async function rescheduleBooking(form: FormData) {
  const id = String(form.get('booking_id'));
  const slug = String(form.get('slug'));
  const slotId = String(form.get('slot_id'));
  const day = String(form.get('ngay') ?? '');
  const back = `/p/${encodeURIComponent(slug)}/chon-gio?doi=${id}${day ? `&ngay=${day}` : ''}`;
  const c = await requireCustomer(back);
  const { data, error } = await createSupabaseAdmin().rpc('reschedule_booking', { p_booking: id, p_customer: c.id, p_new_slot: slotId });
  if (error) redirect(`${back}&loi=${bookingErrorCode(error.message)}`);
  redirect(`/lich-hen/${data}?da-doi=1`);
}

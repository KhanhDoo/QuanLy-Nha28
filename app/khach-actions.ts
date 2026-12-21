'use server';
import { bookingNote } from '@/lib/booking/note';

import { redirect } from 'next/navigation';
import { createSupabaseServer } from '@/lib/supabase/server';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { siteUrl } from '@/lib/env';
import { requireCustomer } from '@/lib/auth/customer';
import { safeNextPath } from '@/lib/safe-redirect';
import { bookingErrorCode, bookingErrorMessage } from '@/lib/booking/errors';
import { inBackground } from '@/lib/notify/background';
import { bookingEvent, forwardCustomerMessage } from '@/lib/notify/events';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { COOKIE_FIRST, COOKIE_LAST, parseTouch } from '@/lib/attribution';
import { holdAndNext } from '@/lib/booking/hold';
import { PENDING_HOLD_COOKIE, PENDING_HOLD_MAX_AGE, encodePendingHold, resumePath } from '@/lib/booking/pending-hold';

export type FormState = { error?: string; ok?: boolean };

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
  await createSupabaseAdmin().from('customers').update(c.phone_verified ? { full_name: name } : { full_name: name, phone }).eq('id', c.id);
  redirect(next);
}

/** Bấm chọn một giờ: giữ chỗ 15 phút (BR-09). */
export async function holdSlot(form: FormData) {
  const slug = String(form.get('slug'));
  const slotId = String(form.get('slot_id'));
  const day = String(form.get('ngay') ?? '');
  // Nhớ giờ vừa bấm: nếu khách phải đăng nhập (hoặc điền số điện thoại) trước, quay lại sẽ tự giữ đúng giờ này.
  const jar = cookies();
  jar.set(PENDING_HOLD_COOKIE, encodePendingHold({ slug, slotId, day }), { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: PENDING_HOLD_MAX_AGE, path: '/' });
  const c = await requireCustomer(resumePath(slug));
  jar.delete(PENDING_HOLD_COOKIE);
  redirect(await holdAndNext(c.id, slug, slotId, day));
}

/** Ghi nguồn khách (cookie do trình duyệt đặt khi vào trang) vào lịch hẹn và hồ sơ khách. Lỗi thì bỏ qua: không cản việc đặt lịch. */
async function saveAttribution(bookingId: string, customerId: string) {
  try {
    const jar = cookies();
    const last = parseTouch(jar.get(COOKIE_LAST)?.value);
    const first = parseTouch(jar.get(COOKIE_FIRST)?.value);
    if (!last && !first) return;
    const db = createSupabaseAdmin();
    await db.from('bookings').update({ attribution: { last, first } }).eq('id', bookingId).is('attribution', null);
    if (first ?? last) await db.from('customers').update({ first_touch: first ?? last }).eq('id', customerId).is('first_touch', null);
  } catch (e) { console.error('[nguồn khách]', e); }
}

/** Bấm "Đặt lịch": chốt lịch (BR-17) và gửi email cho khách. */
export async function confirmBooking(_prev: FormState, form: FormData): Promise<FormState> {
  const id = String(form.get('booking_id'));
  const c = await requireCustomer(`/dat-lich/${id}`);
  const db = createSupabaseAdmin();
  const { data, error } = await db.rpc('confirm_booking', {
    p_booking: id, p_customer: c.id,
    p_full_name: String(form.get('full_name') ?? ''),
    // Số đã xác minh (Telegram / SMS) không đổi được: luôn dùng số trong hồ sơ, bỏ qua số gửi từ trình duyệt.
    p_phone: c.phone_verified && c.phone ? c.phone : normPhone(String(form.get('phone') ?? '')),
    p_note: bookingNote(form),
  });
  if (error) {
    const code = bookingErrorCode(error.message);
    if (code === 'HOLD_EXPIRED') redirect(`/dat-lich/${id}?loi=HOLD_EXPIRED`);
    return { error: bookingErrorMessage(code) };
  }
  void data;
  await saveAttribution(id, c.id);
  // Email cho khách và Telegram cho quản lý gửi sau khi trả trang, khách không phải chờ.
  inBackground('báo lịch mới', () => bookingEvent(id, 'confirmed'));
  redirect(`/dat-lich/${id}/thanh-cong`);
}

/** Huỷ lịch (BR-21, BR-23). */
export async function cancelBooking(_prev: FormState, form: FormData): Promise<FormState> {
  const id = String(form.get('booking_id'));
  const c = await requireCustomer(`/lich-hen/${id}`);
  const reason = String(form.get('reason') ?? '') + (form.get('reason_note') ? ` · ${String(form.get('reason_note')).slice(0, 300)}` : '');
  const { error } = await createSupabaseAdmin().rpc('cancel_booking', { p_booking: id, p_customer: c.id, p_reason: reason });
  if (error) return { error: bookingErrorMessage(bookingErrorCode(error.message)) };
  inBackground('báo huỷ', () => bookingEvent(id, 'cancelled_by_customer'));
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
  inBackground('báo đổi lịch', () => bookingEvent(data as string, 'rescheduled'));
  redirect(`/lich-hen/${data}?da-doi=1`);
}

/** Khách nhắn quản lý từ trang phòng (QL-26). Tin được chuyển vào Telegram của quản lý. */
export async function sendCustomerMessage(_prev: FormState, form: FormData): Promise<FormState> {
  const slug = String(form.get('slug') ?? '');
  const c = await requireCustomer(`/p/${encodeURIComponent(slug)}/nhan-tin`, { needPhone: false });
  const body = String(form.get('body') ?? '').trim().slice(0, 2000);
  if (!body) return { error: 'Vui lòng nhập nội dung.' };
  const db = createSupabaseAdmin();
  const { data: room } = await db.from('rooms').select('id').eq('slug', slug).maybeSingle();
  if (!room) return { error: 'Không tìm thấy phòng.' };
  const { count } = await db.from('messages').select('id', { count: 'exact', head: true })
    .eq('customer_id', c.id).eq('direction', 'customer').gte('created_at', new Date(Date.now() - 3600_000).toISOString());
  if ((count ?? 0) >= 20) return { error: 'Bạn đã gửi nhiều tin trong 1 giờ. Vui lòng chờ quản lý trả lời.' };
  const { error } = await db.from('messages').insert({ customer_id: c.id, room_id: room.id, direction: 'customer', body });
  if (error) return { error: 'Chưa gửi được, vui lòng thử lại.' };
  inBackground('chuyển tin nhắn', () => forwardCustomerMessage(c.id, room.id, body));
  revalidatePath(`/p/${slug}/nhan-tin`);
  return { ok: true };
}

/** ♥ Lưu / bỏ lưu phòng. Lưu lần đầu thì ghi khách vào "Khách quan tâm" để quản lý chủ động tư vấn. */
export async function toggleFavorite(slug: string): Promise<{ saved?: boolean; login?: string; error?: string }> {
  const { currentUser } = await import('@/lib/auth/server');
  const { ensureCustomer } = await import('@/lib/auth/customer');
  const user = await currentUser();
  if (!user) return { login: `/dang-nhap?next=${encodeURIComponent(`/p/${slug}`)}` };
  const c = await ensureCustomer(user);
  const db = createSupabaseAdmin();
  const { data: room } = await db.from('rooms').select('id').eq('slug', slug).maybeSingle();
  if (!room) return { error: 'Không tìm thấy phòng.' };
  const { data: had } = await db.from('customer_favorites').select('room_id').eq('customer_id', c.id).eq('room_id', room.id).maybeSingle();
  if (had) {
    await db.from('customer_favorites').delete().eq('customer_id', c.id).eq('room_id', room.id);
    revalidatePath('/lich-hen');
    return { saved: false };
  }
  const { error } = await db.from('customer_favorites').insert({ customer_id: c.id, room_id: room.id });
  if (error) return { error: 'Chưa lưu được, vui lòng thử lại.' };
  const { data: open } = await db.from('interested_customers').select('id').eq('customer_id', c.id).eq('room_id', room.id).is('closed_at', null).maybeSingle();
  if (!open) {
    await db.from('interested_customers').insert({
      customer_id: c.id, full_name: c.full_name, phone: c.phone, room_id: room.id, reason: 'considering',
      need: 'Khách bấm ♥ lưu phòng trên trang phòng', last_contact_at: null,
    });
  }
  revalidatePath('/lich-hen');
  return { saved: true };
}

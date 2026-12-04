'use server';

import { redirect } from 'next/navigation';
import { createSupabaseServer } from '@/lib/supabase/server';
import { ensureCustomer } from '@/lib/auth/customer';
import { safeNextPath } from '@/lib/safe-redirect';
import { maskPhone, toE164, toLocal } from '@/lib/phone';

export type PhoneState = { error?: string; info?: string };

/** Lỗi từ Supabase / nhà cung cấp SMS → câu dễ hiểu cho khách. */
function explain(msg: string): string {
  if (/after (\d+) seconds?/i.test(msg)) return `Vui lòng chờ ${/after (\d+) seconds?/i.exec(msg)![1]} giây rồi gửi lại mã.`;
  if (/rate limit|too many/i.test(msg)) return 'Gửi mã quá nhiều lần. Vui lòng thử lại sau ít phút.';
  if (/unverified|trial account/i.test(msg)) return 'Bản dùng thử chỉ gửi được SMS tới số đã đăng ký thử nghiệm. Vui lòng dùng số khác hoặc đăng nhập bằng Google.';
  if (/invalid phone|phone.*invalid/i.test(msg)) return 'Số điện thoại chưa đúng (ví dụ 0912345678).';
  if (/expired|invalid.*token|token.*invalid|otp/i.test(msg)) return 'Mã chưa đúng hoặc đã hết hạn. Kiểm tra tin nhắn mới nhất hoặc bấm Gửi lại mã.';
  if (/provider|sms|twilio/i.test(msg)) return 'Chưa gửi được tin nhắn mã. Vui lòng thử lại sau hoặc đăng nhập bằng Google.';
  return 'Có lỗi xảy ra, vui lòng thử lại.';
}

/** Bước 1: nhận số điện thoại, gửi mã 6 số qua SMS (sau này: Zalo ZNS, SMS dự phòng). */
export async function sendPhoneCode(_prev: PhoneState, form: FormData): Promise<PhoneState> {
  const next = safeNextPath(String(form.get('next') ?? ''), '/lich-hen');
  const phone = toE164(String(form.get('phone') ?? ''));
  if (!phone) return { error: 'Số điện thoại chưa đúng. Nhập số di động Việt Nam, ví dụ 0912345678.' };
  const { error } = await createSupabaseServer().auth.signInWithOtp({ phone, options: { channel: 'sms' } });
  if (error) { console.error('[đăng nhập SĐT] gửi mã', error.message); return { error: explain(error.message) }; }
  redirect(`/dang-nhap/nhap-ma?sdt=${encodeURIComponent(toLocal(phone)!)}&next=${encodeURIComponent(next)}`);
}

/** Bước 2: kiểm tra mã. Đúng thì tạo phiên đăng nhập, lưu số đã xác minh vào hồ sơ khách. */
export async function verifyPhoneCode(_prev: PhoneState, form: FormData): Promise<PhoneState> {
  const next = safeNextPath(String(form.get('next') ?? ''), '/lich-hen');
  const phone = toE164(String(form.get('phone') ?? ''));
  const token = String(form.get('code') ?? '').replace(/\D/g, '');
  if (!phone) return { error: 'Thiếu số điện thoại, vui lòng nhập lại.' };
  if (token.length !== 6) return { error: 'Mã gồm đúng 6 chữ số.' };
  const { data, error } = await createSupabaseServer().auth.verifyOtp({ phone, token, type: 'sms' });
  if (error || !data.user) { console.error('[đăng nhập SĐT] xác minh', error?.message); return { error: explain(error?.message ?? '') }; }
  const c = await ensureCustomer(data.user);
  redirect(c.full_name ? next : `/tai-khoan?next=${encodeURIComponent(next)}`);
}

export async function resendPhoneCode(_prev: PhoneState, form: FormData): Promise<PhoneState> {
  const phone = toE164(String(form.get('phone') ?? ''));
  if (!phone) return { error: 'Thiếu số điện thoại, vui lòng nhập lại.' };
  const { error } = await createSupabaseServer().auth.signInWithOtp({ phone, options: { channel: 'sms' } });
  if (error) return { error: explain(error.message) };
  const now = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' });
  return { info: `✓ Đã gửi mã MỚI tới ${maskPhone(toLocal(phone)!)} lúc ${now}. Mã cũ không dùng được nữa.` };
}

'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createSupabaseServer } from '@/lib/supabase/server';
import { siteUrl } from '@/lib/env';
import { STAFF_COOKIE, currentUser, setStaffCookie, staffDeps } from '@/lib/auth/server';
import { startChallenge, verifyChallenge } from '@/lib/auth/staff-login';
import { hashToken } from '@/lib/auth/codes';

/** Bước 1: chuyển sang trang đăng nhập của Google. */
export async function signInWithGoogle() {
  const supabase = createSupabaseServer();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${siteUrl()}/auth/callback?next=/quan-ly/xac-nhan`, queryParams: { prompt: 'select_account' } },
  });
  if (error || !data.url) redirect('/quan-ly/dang-nhap?loi=google');
  redirect(data.url);
}

export type VerifyState = { error?: string; info?: string; at?: number };

const fmtTime = (d: Date) => d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' });

/** Bước 2: kiểm tra mã 6 số gửi qua email. */
export async function verifyCode(_prev: VerifyState, form: FormData): Promise<VerifyState> {
  const user = await currentUser();
  if (!user) redirect('/quan-ly/dang-nhap');
  const r = await verifyChallenge(staffDeps(), {
    userId: user.id,
    code: String(form.get('code') ?? ''),
    remember: form.get('remember') === 'on',
    userAgent: headers().get('user-agent'),
  });
  if (r.ok) {
    setStaffCookie(r.token, r.expiresAt, form.get('remember') === 'on');
    redirect('/quan-ly');
  }
  switch (r.reason) {
    case 'invalid_format': return { error: 'Mã gồm đúng 6 chữ số.' };
    case 'wrong': return { error: `Mã chưa đúng. Còn ${r.remaining} lần thử.` };
    case 'locked': return { error: `Nhập sai quá 5 lần nên tạm khoá 15 phút. Mở lại lúc ${r.until ? fmtTime(r.until) : 'sau 15 phút'}.` };
    case 'expired': return { error: 'Mã đã hết hạn hoặc đã dùng. Bấm “Gửi lại mã”.' };
    default: return { error: 'Tài khoản này không còn quyền vào trang quản lý.' };
  }
}

export async function resendCode(_prev: VerifyState): Promise<VerifyState> {
  const user = await currentUser();
  if (!user) redirect('/quan-ly/dang-nhap');
  let r: Awaited<ReturnType<typeof startChallenge>>;
  try {
    r = await startChallenge(staffDeps(), { userId: user.id, email: user.email, emailVerified: !!user.email_confirmed_at });
  } catch (e) {
    console.error('[staff-login] không gửi lại được mã', e);
    return { error: 'Không gửi được email mã xác nhận. Vui lòng thử lại sau ít phút.', at: Date.now() };
  }
  const masked = (user.email ?? '').replace(/^(.{2})[^@]*(@.*)$/, '$1•••$2');
  if (r.ok) return { info: `✓ Đã gửi mã MỚI tới ${masked} lúc ${fmtTime(new Date())}. Mã cũ không dùng được nữa — kiểm tra cả mục Spam.`, at: Date.now() };
  if (r.reason === 'too_many') return { error: 'Đã gửi 3 mã chưa dùng trong 1 giờ nên tạm chưa gửi thêm. Dùng mã trong email gần nhất (nhớ kiểm tra thư mục Spam/Quảng cáo), hoặc thử lại sau ít phút.', at: Date.now() };
  if (r.reason === 'locked') return { error: `Chưa gửi mã mới: tài khoản đang tạm khoá vì nhập sai 5 lần. Mở lại lúc ${r.until ? fmtTime(r.until) : 'sau 15 phút'}.`, at: Date.now() };
  return { error: 'Email này chưa được cấp quyền.', at: Date.now() };
}

/** Đăng xuất thiết bị này: thu hồi phiên trên máy chủ và xoá cookie. */
export async function signOut() {
  const token = cookies().get(STAFF_COOKIE)?.value;
  const deps = staffDeps();
  if (token) {
    const s = await deps.repo.findSessionByTokenHash(hashToken(token));
    if (s) await deps.repo.revokeSession(s.id, new Date());
  }
  cookies().delete(STAFF_COOKIE);
  await createSupabaseServer().auth.signOut();
  redirect('/quan-ly/dang-nhap');
}

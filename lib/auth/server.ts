import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { createSupabaseServer } from '@/lib/supabase/server';
import { supabaseStaffAuthRepo } from '@/lib/repo/supabase-staff-auth';
import { createEmailSender } from '@/lib/notify/email';
import { requireEnv } from '@/lib/env';
import { validateSession, type Deps, type StaffContext } from './staff-login';

export const STAFF_COOKIE = 'n28_staff';

export function staffDeps(): Deps {
  return {
    repo: supabaseStaffAuthRepo(createSupabaseAdmin()),
    email: createEmailSender(),
    secret: requireEnv('STAFF_CODE_SECRET'),
  };
}

/** Người dùng Google hiện tại (đã được Supabase kiểm chứng với máy chủ, không chỉ đọc cookie). */
// cache(): trong một lần tải trang, layout và page dùng chung kết quả, không gọi Supabase hai lần.
export const currentUser = cache(async () => {
  const supabase = createSupabaseServer();
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
});

/** Bắt buộc đã qua cả 2 bước đăng nhập quản lý; nếu không thì chuyển về trang đăng nhập. */
export const requireStaff = cache(async (): Promise<StaffContext> => {
  const user = await currentUser();
  if (!user) redirect('/quan-ly/dang-nhap');
  const token = cookies().get(STAFF_COOKIE)?.value;
  const ctx = await validateSession(staffDeps(), { token, userId: user.id });
  // Chỉ báo "phiên đã hết" khi máy này từng đăng nhập quản lý (có cookie phiên) mà phiên không còn hiệu lực.
  // Mới đăng nhập Google (ví dụ lúc đặt lịch như khách) mà chưa nhập mã quản lý thì chỉ đưa về trang đăng nhập.
  if (!ctx) redirect(token ? '/quan-ly/dang-nhap?het-phien=1' : '/quan-ly/dang-nhap');
  return ctx;
});

export function setStaffCookie(token: string, expiresAt: Date, remember: boolean) {
  cookies().set(STAFF_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    // Không "ghi nhớ thiết bị": cookie mất khi đóng trình duyệt; phiên trên máy chủ vẫn hết hạn sau 12 giờ.
    ...(remember ? { expires: expiresAt } : {}),
  });
}

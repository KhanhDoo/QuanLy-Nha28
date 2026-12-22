import { NextResponse, type NextRequest } from 'next/server';
import { createTgLogin, TG_LOGIN_COOKIE, TG_LOGIN_MINUTES } from '@/lib/auth/telegram-login';
import { safeNextPath } from '@/lib/safe-redirect';

export const dynamic = 'force-dynamic';

/** Tạo yêu cầu đăng nhập Telegram mới, gắn với trình duyệt này qua cookie, rồi về trang chờ. */
export async function GET(req: NextRequest) {
  const next = safeNextPath(req.nextUrl.searchParams.get('next') ?? undefined, '/lich-hen');
  const login = await createTgLogin();
  const res = NextResponse.redirect(new URL(`/dang-nhap/telegram?next=${encodeURIComponent(next)}&thu=1`, req.url), 303);
  res.cookies.set(TG_LOGIN_COOKIE, login.token, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: TG_LOGIN_MINUTES * 60 });
  return res;
}

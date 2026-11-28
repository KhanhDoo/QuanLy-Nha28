import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { normalizeSupabaseUrl } from '@/lib/env';

/** Làm mới phiên đăng nhập Google (cookie Supabase) ở mỗi yêu cầu. Việc kiểm tra quyền làm ở máy chủ. */
export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const url = raw ? normalizeSupabaseUrl(raw) : undefined;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return response;
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list) {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  await supabase.auth.getUser();
  return response;
}

export const config = { matcher: ['/quan-ly/:path*', '/p/:path*', '/auth/:path*'] };

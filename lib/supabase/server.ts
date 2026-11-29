import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { requireEnv, supabaseUrl } from '@/lib/env';

/** Supabase theo phiên đăng nhập của người đang dùng (đọc/ghi cookie đăng nhập Google). */
export function createSupabaseServer() {
  const cookieStore = cookies();
  return createServerClient(supabaseUrl(), requireEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY'), {
    global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) },
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(list) {
        try {
          list.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Gọi từ Server Component: không ghi cookie được, middleware sẽ làm mới phiên.
        }
      },
    },
  });
}

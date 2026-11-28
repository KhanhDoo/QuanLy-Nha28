import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { requireEnv } from '@/lib/env';

/** Supabase theo phiên đăng nhập của người đang dùng (đọc/ghi cookie đăng nhập Google). */
export function createSupabaseServer() {
  const cookieStore = cookies();
  return createServerClient(requireEnv('NEXT_PUBLIC_SUPABASE_URL'), requireEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY'), {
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

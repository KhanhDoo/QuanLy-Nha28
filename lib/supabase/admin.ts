import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { requireEnv, supabaseUrl } from '@/lib/env';

/**
 * Supabase với khoá service role — chỉ dùng trên máy chủ, sau khi đã kiểm tra đăng nhập và quyền.
 * Khoá này không bao giờ được gửi xuống trình duyệt.
 */
export function createSupabaseAdmin() {
  return createClient(supabaseUrl(), requireEnv('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
    // Luôn đọc dữ liệu mới: không để Next.js lưu kết quả truy vấn vào bộ nhớ đệm giữa các lượt truy cập.
    global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) },
  });
}

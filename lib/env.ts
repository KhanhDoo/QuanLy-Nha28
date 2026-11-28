/** Đọc biến môi trường bắt buộc; thiếu thì báo lỗi rõ ràng thay vì chạy sai. */
export function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Thiếu biến môi trường ${name} (xem .env.example)`);
  return v;
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
}

/** Địa chỉ dự án Supabase dạng https://xxxx.supabase.co — tự bỏ đuôi thừa như /rest/v1/ nếu dán nhầm. */
export function supabaseUrl(): string {
  return normalizeSupabaseUrl(requireEnv('NEXT_PUBLIC_SUPABASE_URL'));
}

export function normalizeSupabaseUrl(raw: string): string {
  return raw.trim().replace(/\/+$/, '').replace(/\/(rest|auth|storage)\/v1$/, '');
}

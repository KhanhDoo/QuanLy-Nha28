// Tạo (hoặc bật lại) tài khoản chủ nhà đầu tiên.
// Cách dùng: npm run seed:owner -- email@gmail.com "Tên chủ nhà"
// Cần NEXT_PUBLIC_SUPABASE_URL và SUPABASE_SERVICE_ROLE_KEY trong môi trường (hoặc .env.local).
import { readFileSync, existsSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

if (existsSync('.env.local')) {
  for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
    const m = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, '');
  }
}
const [email, fullName] = process.argv.slice(2);
if (!email || !/^[^@\s]+@[^@\s]+$/.test(email)) {
  console.error('Cách dùng: npm run seed:owner -- email@gmail.com "Tên chủ nhà"');
  process.exit(1);
}
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Thiếu NEXT_PUBLIC_SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });
const { error } = await db.from('staff').upsert(
  { email: email.toLowerCase(), full_name: fullName ?? null, role: 'owner', active: true, can_mark_rented: true },
  { onConflict: 'email' },
);
if (error) {
  console.error('Không tạo được:', error.message);
  process.exit(1);
}
console.log(`Đã cấp quyền chủ nhà cho ${email.toLowerCase()}`);

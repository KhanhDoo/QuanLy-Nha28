import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import type { User } from '@supabase/supabase-js';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { currentUser } from './server';

export interface Customer {
  id: string;
  user_id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  no_show_count: number;
}

/** Tạo hồ sơ khách lần đầu đăng nhập Google (D-02). */
export const ensureCustomer = cache(async (user: User): Promise<Customer> => {
  const db = createSupabaseAdmin();
  const { data: found } = await db.from('customers').select('*').eq('user_id', user.id).maybeSingle();
  if (found) return found as Customer;
  const name = (user.user_metadata?.full_name as string | undefined) ?? (user.user_metadata?.name as string | undefined) ?? null;
  const { data, error } = await db.from('customers')
    .insert({ user_id: user.id, email: user.email, full_name: name })
    .select('*').single();
  if (error) {
    // Hai yêu cầu cùng lúc: bản ghi đã được tạo ở yêu cầu kia.
    const { data: again } = await db.from('customers').select('*').eq('user_id', user.id).single();
    return again as Customer;
  }
  return data as Customer;
});

/** Bắt buộc khách đã đăng nhập Google; chưa có số điện thoại thì hỏi trước (D-02). */
export async function requireCustomer(nextPath: string, opts: { needPhone?: boolean } = { needPhone: true }): Promise<Customer> {
  const user = await currentUser();
  if (!user) redirect(`/dang-nhap?next=${encodeURIComponent(nextPath)}`);
  const c = await ensureCustomer(user);
  if (opts.needPhone !== false && !c.phone) redirect(`/tai-khoan?next=${encodeURIComponent(nextPath)}`);
  return c;
}

export async function optionalCustomer(): Promise<Customer | null> {
  const user = await currentUser();
  if (!user) return null;
  return ensureCustomer(user);
}

import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import type { User } from '@supabase/supabase-js';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { currentUser } from './server';
import { toLocal } from '@/lib/phone';

export interface Customer {
  id: string;
  user_id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  no_show_count: number;
  phone_verified?: boolean;
  telegram_chat_id?: number | null;
}

/** Tạo hồ sơ khách lần đầu đăng nhập Google (D-02). */
export const ensureCustomer = cache(async (user: User): Promise<Customer> => {
  const db = createSupabaseAdmin();
  const phone = toLocal(user.phone); // đăng nhập bằng số điện thoại: số đã được xác minh qua OTP
  const { data: found } = await db.from('customers').select('*').eq('user_id', user.id).maybeSingle();
  if (found) {
    if (phone && (found.phone !== phone || !found.phone_verified)) {
      const { data } = await db.from('customers').update({ phone, phone_verified: true }).eq('id', found.id).select('*').single();
      return (data ?? found) as Customer;
    }
    return found as Customer;
  }
  if (phone) {
    // Khách cũ do quản lý đặt giúp qua điện thoại (chưa có tài khoản): gắn vào, giữ nguyên lịch sử (cả số lần vắng mặt).
    const { data: old } = await db.from('customers').select('*').eq('phone', phone).is('user_id', null).order('created_at').limit(1).maybeSingle();
    if (old) {
      const { data } = await db.from('customers').update({ user_id: user.id, phone_verified: true }).eq('id', old.id).select('*').single();
      if (data) return data as Customer;
    }
    const { data, error } = await db.from('customers').insert({ user_id: user.id, phone, phone_verified: true }).select('*').single();
    if (!error) return data as Customer;
    const { data: again } = await db.from('customers').select('*').eq('user_id', user.id).single();
    return again as Customer;
  }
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
  // Thiếu số điện thoại (đăng nhập Google) hoặc thiếu họ tên (đăng nhập bằng số điện thoại) thì hỏi trước.
  if (opts.needPhone !== false && (!c.phone || !c.full_name)) redirect(`/tai-khoan?next=${encodeURIComponent(nextPath)}`);
  return c;
}

export async function optionalCustomer(): Promise<Customer | null> {
  const user = await currentUser();
  if (!user) return null;
  return ensureCustomer(user);
}

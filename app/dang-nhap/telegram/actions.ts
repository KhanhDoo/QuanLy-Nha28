'use server';

import { cookies } from 'next/headers';
import { completeTgLogin, getTgLogin, TG_LOGIN_COOKIE } from '@/lib/auth/telegram-login';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { safeNextPath } from '@/lib/safe-redirect';

export type TgPoll = { state: 'waiting' | 'expired' | 'error' } | { state: 'done'; go: string };

/** Trang chờ hỏi định kỳ: khách đã chia sẻ số trong Telegram chưa? Có rồi thì đăng nhập trình duyệt này. */
export async function pollTelegramLogin(nextRaw: string): Promise<TgPoll> {
  const next = safeNextPath(nextRaw, '/lich-hen');
  const row = await getTgLogin(cookies().get(TG_LOGIN_COOKIE)?.value);
  if (!row || row.used_at || new Date(row.expires_at) < new Date()) return { state: 'expired' };
  if (!row.verified_at || !row.phone) return { state: 'waiting' };
  try {
    await completeTgLogin(row);
  } catch (e) {
    console.error('[đăng nhập Telegram]', e);
    return { state: 'error' };
  }
  cookies().delete(TG_LOGIN_COOKIE);
  const { data } = await createSupabaseAdmin().from('customers').select('full_name').eq('phone', row.phone).eq('phone_verified', true).not('full_name', 'is', null).limit(1).maybeSingle();
  return { state: 'done', go: data?.full_name ? next : `/tai-khoan?next=${encodeURIComponent(next)}` };
}

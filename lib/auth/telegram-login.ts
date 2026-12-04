import 'server-only';
import { randomBytes } from 'node:crypto';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { createSupabaseServer } from '@/lib/supabase/server';

export const TG_LOGIN_COOKIE = 'n28_tgl';
export const TG_LOGIN_MINUTES = 10;

export interface TgLogin { token: string; expires_at: string; chat_id: number | null; phone: string | null; verified_at: string | null; used_at: string | null }

export const botUsername = () => process.env.TELEGRAM_BOT_USERNAME?.replace(/^@/, '') ?? '';
export const tgLoginUrl = (token: string) => `https://t.me/${botUsername()}?start=kl_${token}`;

/** Tạo yêu cầu đăng nhập mới (mã ngẫu nhiên, hết hạn sau 10 phút). */
export async function createTgLogin(): Promise<TgLogin> {
  const db = createSupabaseAdmin();
  const token = randomBytes(18).toString('base64url');
  const expires = new Date(Date.now() + TG_LOGIN_MINUTES * 60_000).toISOString();
  await db.from('customer_tg_logins').delete().lt('created_at', new Date(Date.now() - 86400_000).toISOString());
  const { data, error } = await db.from('customer_tg_logins').insert({ token, expires_at: expires }).select('*').single();
  if (error) throw error;
  return data as TgLogin;
}

export async function getTgLogin(token: string | undefined): Promise<TgLogin | null> {
  if (!token || !/^[A-Za-z0-9_-]{20,40}$/.test(token)) return null;
  const { data } = await createSupabaseAdmin().from('customer_tg_logins').select('*').eq('token', token).maybeSingle();
  return (data as TgLogin) ?? null;
}

const loginEmail = (local: string) => `tg.${local}@nha28.vercel.app`; // chỉ để tạo phiên đăng nhập, không gửi thư tới địa chỉ này

/**
 * Số điện thoại đã được Telegram xác minh → tạo phiên đăng nhập trên trình duyệt này và gắn hồ sơ khách.
 * Cùng một số luôn vào cùng một tài khoản (kể cả tài khoản đã đăng nhập bằng mã SMS trước đó).
 */
export async function completeTgLogin(row: TgLogin): Promise<void> {
  const db = createSupabaseAdmin();
  const phone = row.phone!;
  const { data: owner } = await db.from('customers').select('id, user_id').eq('phone', phone).eq('phone_verified', true)
    .not('user_id', 'is', null).order('created_at').limit(1).maybeSingle();

  let email = loginEmail(phone);
  if (owner?.user_id) {
    const { data: u } = await db.auth.admin.getUserById(owner.user_id as string);
    if (u.user?.email) email = u.user.email;
    else await db.auth.admin.updateUserById(owner.user_id as string, { email, email_confirm: true });
  } else {
    const { error } = await db.auth.admin.createUser({ email, email_confirm: true, user_metadata: { phone, via: 'telegram' } });
    if (error && !/already|exists|registered/i.test(error.message)) throw error;
  }
  const { data: link, error: linkErr } = await db.auth.admin.generateLink({ type: 'magiclink', email });
  if (linkErr || !link.properties?.hashed_token) throw linkErr ?? new Error('Không tạo được phiên đăng nhập');
  const { data: s, error: vErr } = await createSupabaseServer().auth.verifyOtp({ token_hash: link.properties.hashed_token, type: 'magiclink' });
  if (vErr || !s.user) throw vErr ?? new Error('Không tạo được phiên đăng nhập');
  const userId = s.user.id;

  const patch = { phone, phone_verified: true, telegram_chat_id: row.chat_id };
  const { data: mine } = await db.from('customers').select('id').eq('user_id', userId).maybeSingle();
  if (mine) await db.from('customers').update(patch).eq('id', mine.id);
  else {
    // Khách cũ do quản lý đặt giúp (chưa có tài khoản): gắn vào, giữ lịch sử và số lần vắng mặt.
    const { data: old } = await db.from('customers').select('id').eq('phone', phone).is('user_id', null).order('created_at').limit(1).maybeSingle();
    if (old) await db.from('customers').update({ ...patch, user_id: userId }).eq('id', old.id);
    else await db.from('customers').insert({ ...patch, user_id: userId });
  }
  await db.from('customer_tg_logins').update({ used_at: new Date().toISOString() }).eq('token', row.token);
}

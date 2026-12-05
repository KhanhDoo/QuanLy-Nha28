import 'server-only';
import { createSupabaseAdmin } from '@/lib/supabase/admin';

export type LoginKind = 'telegram' | 'google' | 'sms' | 'staff';
export const LOGIN_LABEL: Record<LoginKind, string> = { telegram: 'Telegram', google: 'Google', sms: 'SMS', staff: 'Quản lý tạo' };

export interface CustomerRow {
  id: string; full_name: string | null; phone: string | null; phone_verified: boolean; email: string | null;
  telegram: boolean; no_show_count: number; created_at: Date; login: LoginKind; last_sign_in: Date | null;
  bookings: number; upcoming: number; viewed: number; cancelled: number; messages: number; favorites: number; last_activity: Date;
}

interface AuthInfo { provider: string | null; last_sign_in: string | null; email: string | null; phone: string | null }

/** Thông tin đăng nhập từ Supabase Auth (cách đăng nhập, lần đăng nhập gần nhất). */
async function authUsers(): Promise<Map<string, AuthInfo>> {
  const map = new Map<string, AuthInfo>();
  const admin = createSupabaseAdmin().auth.admin;
  for (let page = 1; page <= 10; page++) {
    const { data, error } = await admin.listUsers({ page, perPage: 1000 });
    if (error || !data) break;
    for (const u of data.users) map.set(u.id, { provider: (u.app_metadata?.provider as string) ?? null, last_sign_in: u.last_sign_in_at ?? null, email: u.email ?? null, phone: u.phone ?? null });
    if (data.users.length < 1000) break;
  }
  return map;
}

export function loginKind(c: { user_id: string | null; telegram_chat_id?: number | null }, a?: AuthInfo): LoginKind {
  if (!c.user_id) return 'staff';
  if (c.telegram_chat_id || a?.email?.startsWith('tg.')) return 'telegram';
  if (a?.provider === 'phone' || (a?.phone && !a.email)) return 'sms';
  return 'google';
}

const max = (...d: (string | null | undefined)[]) => new Date(Math.max(...d.filter(Boolean).map((x) => new Date(x!).getTime())));

/** Danh sách khách kèm mức độ tương tác (lịch, tin nhắn, yêu thích, lần đăng nhập gần nhất). */
export async function listCustomers(): Promise<CustomerRow[]> {
  const db = createSupabaseAdmin();
  const [{ data: cs }, { data: bs }, { data: ms }, { data: fs }, auth] = await Promise.all([
    db.from('customers').select('id, user_id, full_name, phone, phone_verified, email, telegram_chat_id, no_show_count, created_at').order('created_at', { ascending: false }).limit(2000),
    db.from('bookings').select('customer_id, status, starts_at, created_at').limit(10000),
    db.from('messages').select('customer_id, created_at').eq('direction', 'customer').limit(10000),
    db.from('customer_favorites').select('customer_id, created_at').limit(10000),
    authUsers(),
  ]);
  const now = Date.now();
  type Agg = { bookings: number; upcoming: number; viewed: number; cancelled: number; messages: number; favorites: number; last: string[] };
  const agg = new Map<string, Agg>();
  const get = (id: string) => { let a = agg.get(id); if (!a) { a = { bookings: 0, upcoming: 0, viewed: 0, cancelled: 0, messages: 0, favorites: 0, last: [] }; agg.set(id, a); } return a; };
  for (const b of bs ?? []) {
    const a = get(b.customer_id as string); a.bookings++; a.last.push(b.created_at as string);
    if (['confirmed', 'room_held', 'holding'].includes(b.status as string) && new Date(b.starts_at as string).getTime() > now) a.upcoming++;
    if (b.status === 'viewed') a.viewed++;
    if (b.status === 'cancelled') a.cancelled++;
  }
  for (const m of ms ?? []) { const a = get(m.customer_id as string); a.messages++; a.last.push(m.created_at as string); }
  for (const f of fs ?? []) { const a = get(f.customer_id as string); a.favorites++; a.last.push(f.created_at as string); }
  return (cs ?? []).map((c) => {
    const a = agg.get(c.id as string) ?? { bookings: 0, upcoming: 0, viewed: 0, cancelled: 0, messages: 0, favorites: 0, last: [] };
    const au = c.user_id ? auth.get(c.user_id as string) : undefined;
    return {
      id: c.id as string, full_name: c.full_name as string | null, phone: c.phone as string | null, phone_verified: !!c.phone_verified,
      email: c.email as string | null, telegram: !!c.telegram_chat_id, no_show_count: c.no_show_count as number, created_at: new Date(c.created_at as string),
      login: loginKind(c as { user_id: string | null; telegram_chat_id: number | null }, au), last_sign_in: au?.last_sign_in ? new Date(au.last_sign_in) : null,
      bookings: a.bookings, upcoming: a.upcoming, viewed: a.viewed, cancelled: a.cancelled, messages: a.messages, favorites: a.favorites,
      last_activity: max(c.created_at as string, au?.last_sign_in, ...a.last),
    };
  }).sort((x, y) => y.last_activity.getTime() - x.last_activity.getTime());
}

export interface TimelineItem { at: Date; icon: string; text: string; href?: string }

/** Hồ sơ một khách: thông tin + dòng thời gian mọi tương tác. */
export async function customerDetail(id: string) {
  const db = createSupabaseAdmin();
  const { data: c } = await db.from('customers').select('*').eq('id', id).maybeSingle();
  if (!c) return null;
  const [{ data: bs }, { data: ms }, { data: fs }, { data: ints }, au] = await Promise.all([
    db.from('bookings').select('id, status, starts_at, created_at, source, cancel_reason, cancelled_by, viewing_result, room:rooms(name)').eq('customer_id', id).order('created_at', { ascending: false }).limit(100),
    db.from('messages').select('id, direction, body, created_at, room_id, room:rooms(name)').eq('customer_id', id).order('created_at', { ascending: false }).limit(100),
    db.from('customer_favorites').select('created_at, room:rooms(name, slug)').eq('customer_id', id),
    db.from('interested_customers').select('created_at, reason, need, note, room:rooms(name)').eq('customer_id', id),
    c.user_id ? db.auth.admin.getUserById(c.user_id as string).then((r) => r.data.user) : Promise.resolve(null),
  ]);
  type B = { id: string; status: string; starts_at: string; created_at: string; source: string; cancel_reason: string | null; cancelled_by: string | null; viewing_result: string | null; room: { name: string } | null };
  const bookings = (bs ?? []) as unknown as B[];
  const ids = bookings.map((b) => b.id);
  const { data: logs } = ids.length
    ? await db.from('audit_log').select('action, created_at, entity_id, actor_customer_id, actor_staff_id, staff:staff!audit_log_actor_staff_id_fkey(full_name, email)').in('entity_id', ids).order('created_at', { ascending: false }).limit(200)
    : { data: [] };
  const roomOf = new Map(bookings.map((b) => [b.id, b.room?.name ?? 'phòng']));
  const t: TimelineItem[] = [];
  const authInfo: AuthInfo | undefined = au ? { provider: (au.app_metadata?.provider as string) ?? null, last_sign_in: au.last_sign_in_at ?? null, email: au.email ?? null, phone: au.phone ?? null } : undefined;
  const kind = loginKind(c as { user_id: string | null; telegram_chat_id: number | null }, authInfo);
  t.push({ at: new Date(c.created_at as string), icon: 'user', text: kind === 'staff' ? 'Hồ sơ được quản lý tạo (đặt giúp / khách quan tâm)' : `Tạo tài khoản (đăng nhập bằng ${LOGIN_LABEL[kind]})` });
  if (authInfo?.last_sign_in) t.push({ at: new Date(authInfo.last_sign_in), icon: 'shield', text: 'Đăng nhập gần nhất' });
  const STATUS: Record<string, string> = { holding: 'đang giữ chỗ', confirmed: 'đã chốt', room_held: 'tạm hoãn (phòng đang giữ)', viewed: 'đã xem', no_show: 'vắng mặt', cancelled: 'đã huỷ' };
  for (const b of bookings) {
    t.push({ at: new Date(b.created_at), icon: 'cal', text: `${b.source === 'staff' ? 'Quản lý đặt giúp' : 'Đặt lịch'} xem ${b.room?.name ?? 'phòng'} · hiện ${STATUS[b.status] ?? b.status}`, href: `/quan-ly/lich-hen/${b.id}` });
  }
  const ACTION: Record<string, string> = {
    booking_reschedule: 'Đổi giờ xem', booking_cancel: 'Huỷ lịch', booking_confirm: 'Chốt lịch', call_result: 'Quản lý ghi kết quả gọi', booking_call: 'Quản lý ghi kết quả gọi',
    viewing_result: 'Ghi kết quả buổi xem', booking_viewing: 'Ghi kết quả buổi xem', booking_staff_cancel: 'Quản lý huỷ lịch', booking_approve: 'Chủ nhà xác nhận lịch',
    booking_auto_no_show: 'Tự động ghi vắng mặt', booking_followup: 'Đã báo khách',
  };
  for (const l of (logs ?? []) as unknown as { action: string; created_at: string; entity_id: string; actor_customer_id: string | null; staff: { full_name: string | null; email: string } | null }[]) {
    if (['booking_hold', 'booking_create', 'booking_create_for_customer'].includes(l.action)) continue;
    const who = l.staff ? ` (${l.staff.full_name ?? l.staff.email})` : l.actor_customer_id ? ' (khách)' : '';
    t.push({ at: new Date(l.created_at), icon: 'list', text: `${ACTION[l.action] ?? l.action.replace(/_/g, ' ')} · ${roomOf.get(l.entity_id) ?? ''}${who}`, href: `/quan-ly/lich-hen/${l.entity_id}` });
  }
  type M = { id: string; direction: string; body: string; created_at: string; room_id: string | null; room: { name: string } | null };
  for (const m of (ms ?? []) as unknown as M[]) {
    t.push({ at: new Date(m.created_at), icon: 'chat', text: `${m.direction === 'customer' ? 'Khách nhắn' : 'Quản lý trả lời'}${m.room ? ` (${m.room.name})` : ''}: “${m.body.slice(0, 80)}${m.body.length > 80 ? '…' : ''}”`, href: `/quan-ly/tin-nhan/${id}${m.room_id ? `?phong=${m.room_id}` : ''}` });
  }
  for (const f of (fs ?? []) as unknown as { created_at: string; room: { name: string } | null }[]) t.push({ at: new Date(f.created_at), icon: 'heart', text: `Thêm ${f.room?.name ?? 'phòng'} vào danh sách quan tâm` });
  for (const i of (ints ?? []) as unknown as { created_at: string; need: string | null; room: { name: string } | null }[]) t.push({ at: new Date(i.created_at), icon: 'users', text: `Vào danh sách khách quan tâm${i.room ? ` · ${i.room.name}` : ''}${i.need ? ` · ${i.need}` : ''}`, href: '/quan-ly/khach' });
  t.sort((a, b) => b.at.getTime() - a.at.getTime());
  return {
    c: { ...c, telegram: !!c.telegram_chat_id } as Record<string, unknown> & { id: string; full_name: string | null; phone: string | null; phone_verified: boolean; email: string | null; no_show_count: number; created_at: string; telegram: boolean },
    login: kind, lastSignIn: authInfo?.last_sign_in ? new Date(authInfo.last_sign_in) : null,
    stats: { bookings: bookings.length, viewed: bookings.filter((b) => b.status === 'viewed').length, noShow: bookings.filter((b) => b.status === 'no_show').length, cancelled: bookings.filter((b) => b.status === 'cancelled').length, messages: (ms ?? []).filter((m) => m.direction === 'customer').length, favorites: (fs ?? []).length },
    timeline: t,
  };
}

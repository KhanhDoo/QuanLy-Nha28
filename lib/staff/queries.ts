import 'server-only';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import type { StaffContext } from '@/lib/auth/staff-login';
import { must, roomScope } from './scope';

export interface StaffBooking {
  id: string;
  status: 'holding' | 'confirmed' | 'room_held' | 'viewed' | 'no_show' | 'cancelled';
  starts_at: Date;
  ends_at: Date;
  needs_owner_approval: boolean;
  call_attempts: number;
  call_result: string | null;
  last_call_at: Date | null;
  viewing_result: string | null;
  viewing_note: string | null;
  note: string | null;
  source: string;
  reschedule_count: number;
  cancel_reason: string | null;
  cancelled_late: boolean;
  cancelled_by: string | null;
  cancel_kind: string | null;
  followup_done_at: Date | null;
  created_at: Date;
  room: { id: string; name: string; slug: string; address: string | null };
  customer: { id: string; full_name: string | null; phone: string | null; email: string | null; no_show_count: number; phone_verified?: boolean };
}

const COLS: string = 'id,status,starts_at,ends_at,needs_owner_approval,call_attempts,call_result,last_call_at,viewing_result,viewing_note,note,source,reschedule_count,cancel_reason,cancelled_late,cancelled_by,cancel_kind,followup_done_at,created_at,' +
  'room:rooms(id,name,slug,address),customer:customers(id,full_name,phone,email,no_show_count,phone_verified)';

const toBooking = (r: Record<string, unknown>): StaffBooking => ({
  ...(r as unknown as StaffBooking),
  starts_at: new Date(r.starts_at as string),
  ends_at: new Date(r.ends_at as string),
  created_at: new Date(r.created_at as string),
  last_call_at: r.last_call_at ? new Date(r.last_call_at as string) : null,
  followup_done_at: r.followup_done_at ? new Date(r.followup_done_at as string) : null,
});

export async function listStaffBookings(ctx: StaffContext, opts: { from: Date; to: Date; statuses?: string[]; roomId?: string; limit?: number }) {
  let q = createSupabaseAdmin().from('bookings').select(COLS)
    .gte('starts_at', opts.from.toISOString()).lt('starts_at', opts.to.toISOString())
    .order('starts_at').limit(opts.limit ?? 500);
  if (opts.statuses) q = q.in('status', opts.statuses);
  const scope = roomScope(ctx);
  if (scope) q = q.in('room_id', scope);
  if (opts.roomId) q = q.eq('room_id', opts.roomId);
  return (must(await q) ?? []).map((r) => toBooking(r as unknown as Record<string, unknown>));
}

export async function getStaffBooking(ctx: StaffContext, id: string): Promise<StaffBooking | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const r = must(await createSupabaseAdmin().from('bookings').select(COLS).eq('id', id).maybeSingle());
  if (!r) return null;
  const b = toBooking(r as unknown as Record<string, unknown>);
  const scope = roomScope(ctx);
  return scope && !scope.includes(b.room.id) ? null : b;
}

/** Lịch sử của một khách (để biết từng vắng mặt, đã xem phòng nào). */
export async function customerHistory(ctx: StaffContext, customerId: string) {
  let q = createSupabaseAdmin().from('bookings').select(COLS).eq('customer_id', customerId).order('starts_at', { ascending: false }).limit(20);
  const scope = roomScope(ctx);
  if (scope) q = q.in('room_id', scope);
  return (must(await q) ?? []).map((r) => toBooking(r as unknown as Record<string, unknown>));
}

export interface StaffRoom {
  id: string; slug: string; name: string; area_m2: number | null; price_vnd: number | null; deposit_months: number | null;
  electricity_vnd_kwh: number | null; water_vnd_person: number | null; service_fee_vnd: number | null; internet_vnd: number | null;
  parking_vnd: number | null; amenities: string[]; description: string | null; address: string | null;
  map_url?: string | null; map_lat?: number | null; map_lng?: number | null;
  status: 'trong' | 'dang_giu' | 'da_thue' | 'dang_sua'; held_until: string | null; link_enabled: boolean;
  room_photos?: { id: string; storage_path: string; sort: number }[];
}

export async function listStaffRooms(ctx: StaffContext): Promise<StaffRoom[]> {
  let q = createSupabaseAdmin().from('rooms').select('*').order('name');
  const scope = roomScope(ctx);
  if (scope) q = q.in('id', scope);
  return (must(await q) ?? []) as StaffRoom[];
}

export async function getStaffRoom(ctx: StaffContext, id: string): Promise<StaffRoom | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const scope = roomScope(ctx);
  if (scope && !scope.includes(id)) return null;
  const r = must(await createSupabaseAdmin().from('rooms').select('*, room_photos(id, storage_path, sort)').eq('id', id).maybeSingle());
  return (r as StaffRoom) ?? null;
}

export const photoUrl = (path: string) => createSupabaseAdmin().storage.from('room-photos').getPublicUrl(path).data.publicUrl;

export interface StaffSlot { id: string; starts_at: Date; active: boolean; booking: { id: string; status: string; name: string | null } | null }

/** Khung giờ của phòng kèm lịch đang chiếm (QL-05). */
export async function listRoomSlots(roomId: string, from: Date, to: Date): Promise<StaffSlot[]> {
  const db = createSupabaseAdmin();
  const [slots, bookings] = await Promise.all([
    db.from('availability_slots').select('*').eq('room_id', roomId).gte('starts_at', from.toISOString()).lt('starts_at', to.toISOString()).order('starts_at'),
    db.from('bookings').select('id, slot_id, status, customer:customers(full_name)').eq('room_id', roomId)
      .in('status', ['holding', 'confirmed', 'room_held']).gte('starts_at', from.toISOString()).lt('starts_at', to.toISOString()),
  ]);
  const bySlot = new Map((must(bookings) ?? []).map((b) => [b.slot_id as string, b as unknown as { id: string; status: string; customer: { full_name: string | null } | null }]));
  return (must(slots) ?? [])
    .filter((s) => (s as { active?: boolean }).active !== false)
    .map((s) => {
      const b = bySlot.get(s.id as string);
      return { id: s.id as string, starts_at: new Date(s.starts_at as string), active: true, booking: b ? { id: b.id, status: b.status, name: b.customer?.full_name ?? null } : null };
    });
}

export interface Interested {
  id: string; full_name: string | null; phone: string | null; need: string | null; reason: string | null; note: string | null;
  last_contact_at: string | null; closed_at: string | null; created_at: string; customer_id: string | null;
  room: { id: string; name: string } | null;
}

export async function listInterested(ctx: StaffContext, includeClosed: boolean): Promise<Interested[]> {
  let q = createSupabaseAdmin().from('interested_customers').select('*, room:rooms(id, name)').order('created_at', { ascending: false }).limit(200);
  if (!includeClosed) q = q.is('closed_at', null);
  const rows = (must(await q) ?? []) as Interested[];
  const scope = roomScope(ctx);
  return scope ? rows.filter((r) => !r.room || scope.includes(r.room.id)) : rows;
}

export interface Thread { customer_id: string; room_id: string | null; name: string | null; phone: string | null; room: string | null; last: string; last_at: Date; from: string; unread: number }

/** Danh sách cuộc trò chuyện: mỗi (khách, phòng) một dòng, mới nhất lên đầu (QL-26). */
export async function listThreads(ctx: StaffContext): Promise<Thread[]> {
  let q = createSupabaseAdmin().from('messages')
    .select('customer_id, room_id, body, direction, created_at, read_at, customer:customers(full_name, phone), room:rooms(name)')
    .order('created_at', { ascending: false }).limit(500);
  const scope = roomScope(ctx);
  if (scope) q = q.in('room_id', scope);
  const rows = (must(await q) ?? []) as unknown as { customer_id: string; room_id: string | null; body: string; direction: string; created_at: string; read_at: string | null; customer: { full_name: string | null; phone: string | null } | null; room: { name: string } | null }[];
  const map = new Map<string, Thread>();
  for (const r of rows) {
    const k = `${r.customer_id}:${r.room_id ?? '-'}`;
    let t = map.get(k);
    if (!t) {
      t = { customer_id: r.customer_id, room_id: r.room_id, name: r.customer?.full_name ?? null, phone: r.customer?.phone ?? null, room: r.room?.name ?? null, last: r.body, last_at: new Date(r.created_at), from: r.direction, unread: 0 };
      map.set(k, t);
    }
    if (r.direction === 'customer' && !r.read_at) t.unread++;
  }
  return [...map.values()];
}

export interface Msg { id: string; direction: 'customer' | 'staff'; body: string; created_at: Date; staff_name: string | null }

export async function listMessages(customerId: string, roomId: string | null): Promise<Msg[]> {
  let q = createSupabaseAdmin().from('messages').select('id, direction, body, created_at, staff:staff(full_name)').eq('customer_id', customerId).order('created_at').limit(300);
  q = roomId ? q.eq('room_id', roomId) : q.is('room_id', null);
  return ((must(await q) ?? []) as unknown as { id: string; direction: 'customer' | 'staff'; body: string; created_at: string; staff: { full_name: string | null } | null }[])
    .map((m) => ({ id: m.id, direction: m.direction, body: m.body, created_at: new Date(m.created_at), staff_name: m.staff?.full_name ?? null }));
}

/**
 * Khách cần được báo vì phòng đổi trạng thái: lịch bị huỷ do phòng đã thuê / đang sửa, hoặc đang tạm hoãn vì phòng
 * đang giữ — chưa ai đánh dấu "đã báo khách". Giữ trong danh sách tới khi quản lý báo xong (kể cả khách không có email).
 */
export async function listFollowups(ctx: StaffContext, roomId?: string): Promise<StaffBooking[]> {
  let q = createSupabaseAdmin().from('bookings').select(COLS).is('followup_done_at', null)
    .or('cancel_kind.not.is.null,status.eq.room_held').gte('starts_at', new Date(Date.now() - 86400_000).toISOString())
    .order('starts_at').limit(100);
  const scope = roomScope(ctx);
  if (scope) q = q.in('room_id', scope);
  if (roomId) q = q.eq('room_id', roomId);
  const { data, error } = await q;
  if (error) return []; // chưa nâng cấp cơ sở dữ liệu: bỏ qua
  return (data ?? []).map((r) => toBooking(r as unknown as Record<string, unknown>)).filter((b) => b.status === 'room_held' || b.status === 'cancelled');
}

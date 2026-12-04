import 'server-only';
import { cache } from 'react';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { computeSlotViews, type SlotView } from './slots';
import { dayKey } from './time';
export type { SlotView, SlotState } from './slots';

export interface Room {
  id: string;
  slug: string;
  name: string;
  area_m2: number | null;
  price_vnd: number | null;
  deposit_months: number | null;
  electricity_vnd_kwh: number | null;
  water_vnd_person: number | null;
  service_fee_vnd: number | null;
  internet_vnd: number | null;
  parking_vnd: number | null;
  amenities: string[];
  description: string | null;
  address: string | null;
  status: 'trong' | 'dang_giu' | 'da_thue' | 'dang_sua';
  held_until: string | null;
  link_enabled: boolean;
  photos: string[];
}


export interface BookingView {
  id: string;
  status: 'holding' | 'confirmed' | 'room_held' | 'viewed' | 'no_show' | 'cancelled';
  starts_at: Date;
  ends_at: Date;
  hold_expires_at: Date | null;
  note: string | null;
  needs_owner_approval: boolean;
  reschedule_count: number;
  cancelled_late: boolean;
  cancel_reason: string | null;
  cancel_kind?: string | null;
  cancelled_by?: string | null;
  created_at?: string;
  room: Pick<Room, 'id' | 'slug' | 'name' | 'address' | 'price_vnd' | 'area_m2'> & { cover: string | null };
}

const ACTIVE = ['holding', 'confirmed', 'room_held'];

/** Đường dẫn mở được khi bật và phòng chưa cho thuê (BR-14, QL-22). */
export const roomBookable = (r: Pick<Room, 'link_enabled' | 'status'>) => r.link_enabled && r.status !== 'da_thue' && r.status !== 'dang_sua';

export const getRoomBySlug = cache(async (slug: string): Promise<Room | null> => {
  const db = createSupabaseAdmin();
  const { data, error } = await db.from('rooms').select('*, room_photos(storage_path, sort)').eq('slug', slug).maybeSingle();
  if (error) throw new Error(`Không đọc được phòng "${slug}": ${error.message}`); // lỗi kết nối/cấu hình, không phải 404
  if (!data) return null;
  const photos = ((data.room_photos ?? []) as { storage_path: string; sort: number }[])
    .sort((a, b) => a.sort - b.sort)
    .map((p) => db.storage.from('room-photos').getPublicUrl(p.storage_path).data.publicUrl);
  return { ...(data as Room), photos };
});

/** Khung giờ khách được thấy: trong khung 4 giờ – 7 ngày, chưa có ai chốt (BR-08); đang có người giữ thì hiện mờ. */
export async function listSlots(roomId: string, customerId: string | null, now = new Date(), heldUntil: string | null = null): Promise<SlotView[]> {
  const db = createSupabaseAdmin();
  const from = new Date(now.getTime() + 4 * 3600_000).toISOString();
  const to = new Date(now.getTime() + 7 * 86400_000).toISOString();
  const [{ data: slots }, { data: bookings }] = await Promise.all([
    db.from('availability_slots').select('*').eq('room_id', roomId).gte('starts_at', from).lte('starts_at', to).order('starts_at'),
    db.from('bookings').select('slot_id, customer_id, status, hold_expires_at').eq('room_id', roomId).in('status', ACTIVE).gte('starts_at', from),
  ]);
  // Giờ quản lý đã gỡ (active = false) không hiện cho khách.
  // Giờ quản lý đã gỡ (active = false) và giờ trong thời gian phòng đang giữ (BR-29) không hiện cho khách.
  const live = (slots ?? []).filter((s) => (s as { active?: boolean }).active !== false && !(heldUntil && dayKey(new Date(s.starts_at as string)) <= heldUntil)) as { id: string; starts_at: string; ends_at: string }[];
  return computeSlotViews(live, bookings ?? [], customerId, now);
}

const BOOKING_COLS = 'id, status, starts_at, ends_at, hold_expires_at, note, needs_owner_approval, reschedule_count, cancelled_late, cancel_reason, cancelled_by, created_at, room:rooms(id, slug, name, address, map_url, map_lat, map_lng, price_vnd, area_m2, room_photos(storage_path, sort))';

/** Ảnh bìa = ảnh có thứ tự nhỏ nhất. */
export function coverUrl(photos: { storage_path: string; sort: number }[] | null | undefined): string | null {
  const first = [...(photos ?? [])].sort((a, b) => a.sort - b.sort)[0];
  return first ? createSupabaseAdmin().storage.from('room-photos').getPublicUrl(first.storage_path).data.publicUrl : null;
}

function toBooking(r: Record<string, unknown>): BookingView {
  const room = r.room as (BookingView['room'] & { room_photos?: { storage_path: string; sort: number }[] }) | null;
  return {
    ...(r as unknown as BookingView),
    room: { ...(room as BookingView['room']), cover: coverUrl(room?.room_photos) },
    starts_at: new Date(r.starts_at as string),
    ends_at: new Date(r.ends_at as string),
    hold_expires_at: r.hold_expires_at ? new Date(r.hold_expires_at as string) : null,
  };
}

export async function getBookingForCustomer(id: string, customerId: string): Promise<BookingView | null> {
  const db = createSupabaseAdmin();
  const { data } = await db.from('bookings').select(BOOKING_COLS).eq('id', id).eq('customer_id', customerId).maybeSingle();
  return data ? toBooking(data) : null;
}

/** Lý do huỷ do hệ thống tự sinh (đổi giờ, chọn giờ khác, hết giữ chỗ) — không hiện trong danh sách của khách. */
export const SILENT_CANCEL = new Set(['Đổi lịch', 'Chọn giờ khác', 'Hết thời gian giữ chỗ']);

export async function listCustomerBookings(customerId: string): Promise<BookingView[]> {
  const db = createSupabaseAdmin();
  const { data } = await db.from('bookings').select(BOOKING_COLS).eq('customer_id', customerId)
    .neq('status', 'holding').order('starts_at', { ascending: false }).limit(50);
  return (data ?? []).map(toBooking).filter((b) => !(b.status === 'cancelled' && SILENT_CANCEL.has(b.cancel_reason ?? '')));
}

/** Lịch còn hiệu lực của khách cho một phòng: đã chốt, hoặc đang giữ chỗ chưa hết 15 phút (BR-39: mỗi phòng một lịch). */
export async function getActiveBookingForRoom(customerId: string, roomId: string, now = new Date()): Promise<BookingView | null> {
  const db = createSupabaseAdmin();
  const { data } = await db.from('bookings').select(BOOKING_COLS).eq('customer_id', customerId).eq('room_id', roomId)
    .in('status', ['holding', 'confirmed', 'room_held']).order('created_at', { ascending: false }).limit(1).maybeSingle();
  if (!data) return null;
  const b = toBooking(data);
  if (b.status === 'holding' && (!b.hold_expires_at || b.hold_expires_at <= now)) return null;
  return b;
}

export async function isFavorite(customerId: string, roomId: string): Promise<boolean> {
  const { data, error } = await createSupabaseAdmin().from('customer_favorites').select('room_id').eq('customer_id', customerId).eq('room_id', roomId).maybeSingle();
  return !error && !!data;
}

export interface FavoriteRoom { id: string; slug: string; name: string; price_vnd: number | null; area_m2: number | null; status: Room['status']; link_enabled: boolean; cover: string | null }

export async function listFavorites(customerId: string): Promise<FavoriteRoom[]> {
  const { data, error } = await createSupabaseAdmin().from('customer_favorites')
    .select('created_at, room:rooms(id, slug, name, price_vnd, area_m2, status, link_enabled, room_photos(storage_path, sort))')
    .eq('customer_id', customerId).order('created_at', { ascending: false });
  if (error) return [];
  return (data ?? []).map((f) => {
    const r = f.room as unknown as FavoriteRoom & { room_photos?: { storage_path: string; sort: number }[] };
    return { ...r, cover: coverUrl(r.room_photos) };
  }).filter((r) => r.id);
}

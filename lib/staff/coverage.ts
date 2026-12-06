import 'server-only';
import { createSupabaseAdmin } from '@/lib/supabase/admin';

export interface Coverage { last: Date | null; days: number; free: number }

/** Mỗi phòng đã mở lịch rảnh tới ngày nào (giờ trống còn lại trong tương lai). */
export async function roomCoverage(roomIds: string[]): Promise<Map<string, Coverage>> {
  const map = new Map<string, Coverage>();
  if (!roomIds.length) return map;
  const db = createSupabaseAdmin();
  const now = new Date();
  const [{ data: slots }, { data: busy }] = await Promise.all([
    db.from('availability_slots').select('id, room_id, starts_at').in('room_id', roomIds).eq('active', true).gt('starts_at', now.toISOString()).limit(5000),
    db.from('bookings').select('slot_id').in('room_id', roomIds).in('status', ['holding', 'confirmed', 'room_held']).gt('starts_at', now.toISOString()),
  ]);
  const taken = new Set((busy ?? []).map((b) => b.slot_id as string));
  for (const id of roomIds) map.set(id, { last: null, days: 0, free: 0 });
  for (const s of slots ?? []) {
    const c = map.get(s.room_id as string)!;
    const t = new Date(s.starts_at as string);
    if (!c.last || t > c.last) c.last = t;
    if (!taken.has(s.id as string)) c.free++;
  }
  for (const c of map.values()) c.days = c.last ? Math.max(0, Math.ceil((c.last.getTime() - now.getTime()) / 86400_000)) : 0;
  return map;
}

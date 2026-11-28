import { isInBookingWindow } from './time';

export type SlotState = 'free' | 'held' | 'mine';
export interface SlotView { id: string; starts_at: Date; ends_at: Date; state: SlotState }
export interface SlotRow { id: string; starts_at: string; ends_at: string }
export interface ActiveBookingRow { slot_id: string; customer_id: string; status: string; hold_expires_at: string | null }

/**
 * Khung giờ khách được thấy (BR-08, BR-09, BR-10, BR-11): trong khung 4 giờ – 7 ngày; người khác đã chốt thì ẩn;
 * người khác đang giữ (chưa hết 15 phút) thì hiện "Đang có người chọn"; của chính khách thì đánh dấu.
 */
export function computeSlotViews(slots: SlotRow[], bookings: ActiveBookingRow[], customerId: string | null, now: Date): SlotView[] {
  const busy = new Map<string, ActiveBookingRow>();
  for (const b of bookings) {
    if (b.status === 'holding' && (!b.hold_expires_at || new Date(b.hold_expires_at) <= now)) continue;
    if (!['holding', 'confirmed', 'room_held'].includes(b.status)) continue;
    busy.set(b.slot_id, b);
  }
  const out: SlotView[] = [];
  for (const s of slots) {
    const start = new Date(s.starts_at);
    if (!isInBookingWindow(start, now)) continue;
    const b = busy.get(s.id);
    let state: SlotState = 'free';
    if (b) {
      if (customerId && b.customer_id === customerId) state = 'mine';
      else if (b.status === 'holding') state = 'held';
      else continue;
    }
    out.push({ id: s.id, starts_at: start, ends_at: new Date(s.ends_at), state });
  }
  return out.sort((a, b) => +a.starts_at - +b.starts_at);
}

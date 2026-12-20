import type { SlotView } from './queries';

/** Các giờ còn trống gần ngày `day` (yyyy-mm-dd, tính từ 12:00 giờ Việt Nam) nhất, xếp theo thứ tự thời gian. */
export function nearbySlots(slots: SlotView[], day: string, n = 3): SlotView[] {
  const noon = new Date(`${day}T05:00:00Z`).getTime();
  const free = slots.filter((s) => s.state === 'free');
  if (Number.isNaN(noon)) return free.slice(0, n);
  return [...free].sort((a, b) => Math.abs(+a.starts_at - noon) - Math.abs(+b.starts_at - noon)).slice(0, n).sort((a, b) => +a.starts_at - +b.starts_at);
}

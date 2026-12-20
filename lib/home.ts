import { UPCOMING, upcomingActive } from './house';

/**
 * Tách phần giới thiệu chủ nhà nhập: đoạn đầu lên cạnh ảnh bìa, các dòng còn lại xuống mục "Về tòa nhà".
 * Bỏ dòng ưu đãi và dòng tiện ích đang làm vì trang chủ đã có chỗ riêng cho hai việc này (tự ẩn khi quá hạn).
 */
export function splitAbout(text: string | null, now = new Date()): { intro: string; points: string[] } {
  const lines = (text ?? '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const upcoming = UPCOMING.items.map((u) => u.label.toLowerCase());
  const keep = lines.filter((l) => !/^🎁|cọc trước/i.test(l) && !(upcomingActive(now) && /hoàn thiện/i.test(l) && upcoming.some((u) => l.toLowerCase().includes(u))));
  const cut = keep.findIndex((l) => /^[•\-–*]/.test(l));
  const intro = (cut < 0 ? keep : keep.slice(0, cut)).join(' ');
  const points = cut < 0 ? [] : keep.slice(cut).map((l) => l.replace(/^[•\-–*]\s*/, ''));
  return { intro, points };
}

/** Điểm khác nhau giữa các phòng, để khách so sánh ngay trên thẻ: loại bếp, đồ riêng. Tối đa 2. */
export const roomTraits = (amenities: string[]) => amenities.filter((a) => /bếp|riêng|tủ đồ/i.test(a)).slice(0, 2);

/** Hai ảnh trong phòng đặt cạnh ảnh bìa: ưu tiên ảnh có nhãn phòng ngủ, góc làm việc. Phần còn lại cho mục "Không gian". */
export function heroPhotos<T extends { label: string | null }>(photos: T[]): { side: T[]; spaces: T[] } {
  const rest = photos.slice(1);
  if (rest.length < 2) return { side: [], spaces: rest };
  const inside = rest.filter((p) => /phòng ngủ|góc làm việc|bếp/i.test(p.label ?? ''));
  const side = [...inside, ...rest.filter((p) => !inside.includes(p))].slice(0, 2);
  return { side, spaces: rest.filter((p) => !side.includes(p)) };
}

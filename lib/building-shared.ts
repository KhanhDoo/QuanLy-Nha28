/** Phần dùng chung (máy chủ + trình duyệt) cho trang chủ tòa nhà: danh mục tiện ích, bố cục ảnh, ô bản đồ. */

export interface Amenity { key: string; label: string; icon: string }

/** Tiện ích của TÒA NHÀ (không phải của từng phòng). Thứ tự ở đây là thứ tự hiện trên trang chủ. */
export const BUILDING_AMENITIES: Amenity[] = [
  { key: 'camera', label: 'Camera an ninh', icon: 'cctv' },
  { key: 'thang_may', label: 'Thang máy', icon: 'lift' },
  { key: 'khu_giat', label: 'Khu giặt', icon: 'washer' },
  { key: 'san_thuong', label: 'Sân thượng', icon: 'rooftop' },
  { key: 'cafe', label: 'Quầy cafe', icon: 'cup' },
  { key: 'van_tay', label: 'Khoá vân tay', icon: 'finger' },
  { key: 'wifi', label: 'Wifi', icon: 'wifi' },
  { key: 'de_xe', label: 'Chỗ để xe', icon: 'scooter' },
  { key: 'pccc', label: 'PCCC', icon: 'fire' },
];

export const amenityList = (keys: string[]) => BUILDING_AMENITIES.filter((a) => keys.includes(a.key));
export const cleanAmenities = (keys: string[]) => BUILDING_AMENITIES.map((a) => a.key).filter((k) => keys.includes(k));

export type BentoShape = 'tall' | 'wide' | 'small';

/**
 * Bố cục lưới 2 cột "Không gian": lặp các khối [cao + nhỏ + nhỏ] → [rộng] → [nhỏ + nhỏ].
 * Không để lại ô trống: thiếu ảnh cho một khối thì ảnh lẻ cuối cùng trải hết hàng.
 */
export function bentoShapes(total: number): BentoShape[] {
  const blocks: BentoShape[][] = [['tall', 'small', 'small'], ['wide'], ['small', 'small']];
  const out: BentoShape[] = [];
  for (let b = 0; out.length < total; b++) {
    const left = total - out.length;
    const block = blocks[b % 3];
    if (left >= block.length) out.push(...block);
    else if (left === 1) out.push('wide');
    else out.push('small', 'small');
  }
  return out;
}

/** Trạng thái phòng như khách thấy ở trang chủ. Phòng đã thuê không hiện. */
export function homeRoomState(status: string): { label: string; tone: 'ok' | 'wait'; clickable: boolean } | null {
  if (status === 'trong') return { label: 'Còn trống', tone: 'ok', clickable: true };
  if (status === 'dang_giu') return { label: 'Đang có người giữ', tone: 'wait', clickable: true };
  if (status === 'dang_sua') return { label: 'Sắp trống', tone: 'wait', clickable: false };
  return null;
}

/** Đường dẫn Zalo từ số điện thoại hoặc link dán vào; trả null nếu không hợp lệ. */
export function zaloLink(raw: string): string | null {
  const s = raw.trim();
  if (!s) return null;
  if (/^https:\/\/(zalo\.me|chat\.zalo\.me)\//i.test(s)) return s;
  const digits = s.replace(/[\s.()-]/g, '').replace(/^\+?84/, '0');
  return /^0\d{9}$/.test(digits) ? `https://zalo.me/${digits}` : null;
}

export interface Nearby { name: string; note: string | null }

/** Ô nhập "mỗi dòng một địa điểm": "Chợ Bình Trưng - 3 phút" (dấu - | · hoặc : ngăn tên và ghi chú). Tối đa 8 dòng. */
export function parseNearby(text: string): Nearby[] {
  return text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 8).map((l) => {
    const m = /^(.+?)\s+[-–|·:]\s+(.+)$/.exec(l);
    return { name: (m ? m[1] : l).slice(0, 60), note: m ? m[2].slice(0, 30) : null };
  });
}
export const nearbyText = (list: Nearby[]) => list.map((n) => (n.note ? `${n.name} - ${n.note}` : n.name)).join('\n');

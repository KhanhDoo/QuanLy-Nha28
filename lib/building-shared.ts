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

export const TILE = 256;

/**
 * Lưới 3×3 ô bản đồ OpenStreetMap quanh một toạ độ. Vị trí mỗi ô tính theo pixel so với điểm ghim
 * (đặt ở giữa khung), nên khung rộng hay hẹp thì ghim vẫn nằm đúng giữa — tối đa 512×512 px quanh ghim.
 */
export function mapTiles(lat: number, lng: number, zoom = 16): { url: string; left: number; top: number }[] {
  const n = 2 ** zoom;
  const x = ((lng + 180) / 360) * n;
  const r = (lat * Math.PI) / 180;
  const y = ((1 - Math.asinh(Math.tan(r)) / Math.PI) / 2) * n;
  const cx = x * TILE, cy = y * TILE;
  const tx = Math.floor(x), ty = Math.floor(y);
  const out: { url: string; left: number; top: number }[] = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const X = tx + dx, Y = ty + dy;
      if (Y < 0 || Y >= n) continue;
      out.push({ url: `https://tile.openstreetmap.org/${zoom}/${((X % n) + n) % n}/${Y}.png`, left: Math.round(X * TILE - cx), top: Math.round(Y * TILE - cy) });
    }
  }
  return out;
}

/** Đường dẫn Zalo từ số điện thoại hoặc link dán vào; trả null nếu không hợp lệ. */
export function zaloLink(raw: string): string | null {
  const s = raw.trim();
  if (!s) return null;
  if (/^https:\/\/(zalo\.me|chat\.zalo\.me)\//i.test(s)) return s;
  const digits = s.replace(/[\s.()-]/g, '').replace(/^\+?84/, '0');
  return /^0\d{9}$/.test(digits) ? `https://zalo.me/${digits}` : null;
}

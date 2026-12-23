import type { HomeRoom } from './building';
import { UPCOMING, upcomingActive } from './house';

/** Bỏ dòng ưu đãi chủ nhà nhập tay: số tiền và hạn chỉ lấy từ `PROMO` để không còn chỗ nào hiện ưu đãi cũ. */
export const withoutPromo = (text: string | null) => (text ?? '').split(/\r?\n/).filter((l) => !/^\s*🎁|cọc trước/iu.test(l)).join('\n');

/**
 * Tách phần giới thiệu chủ nhà nhập: đoạn đầu lên cạnh ảnh bìa, các dòng còn lại xuống mục "Về tòa nhà".
 * Bỏ dòng ưu đãi và dòng tiện ích đang làm vì trang chủ đã có chỗ riêng cho hai việc này (tự ẩn khi quá hạn).
 */
export function splitAbout(text: string | null, now = new Date()): { intro: string; points: string[] } {
  const lines = withoutPromo(text).split('\n').map((l) => l.trim()).filter(Boolean);
  const upcoming = UPCOMING.items.map((u) => u.label.toLowerCase());
  const keep = lines.filter((l) => !(upcomingActive(now) && /hoàn thiện/i.test(l) && upcoming.some((u) => l.toLowerCase().includes(u))));
  const cut = keep.findIndex((l) => /^[•\-–*]/.test(l));
  const intro = (cut < 0 ? keep : keep.slice(0, cut)).join(' ');
  const points = cut < 0 ? [] : keep.slice(cut).map((l) => l.replace(/^[•\-–*]\s*/, ''));
  return { intro, points };
}

export interface RoomType { key: 'tach' | 'trong'; name: string; about: string; cover: string | null; rooms: HomeRoom[]; free: number; from: number | null; varied: boolean; notes: { name: string; extra: string | null; price: number }[] }

const KITCHEN = {
  tach: { name: 'Phòng tách bếp', about: 'Bếp ngăn riêng, không ám mùi vào chỗ ngủ.' },
  trong: { name: 'Phòng có bếp trong phòng', about: 'Bếp cùng không gian ngủ.' },
} as const;

/** Đồ riêng đáng nói của một phòng: "Máy giặt riêng", "Tủ đồ gỗ". */
const extrasOf = (r: HomeRoom) => (r.amenities ?? []).filter((a) => /riêng|tủ đồ/i.test(a));
const low = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/**
 * Gom phòng theo loại bếp: khách chọn loại trước, số phòng sau. Phòng có tiện ích "Tách bếp" là một loại,
 * còn lại là "bếp trong phòng" (nhà 28 phòng nào cũng có bếp). Loại còn phòng trống đứng trước.
 * `notes`: phòng có giá khác giá thấp nhất của loại, ghi riêng để khách không bất ngờ.
 */
export function roomTypes(rooms: HomeRoom[]): RoomType[] {
  const kind = (r: HomeRoom) => ((r.amenities ?? []).some((a) => /tách bếp/i.test(a)) ? 'tach' : 'trong');
  return (['tach', 'trong'] as const).flatMap((key) => {
    const list = rooms.filter((r) => kind(r) === key).sort((a, b) => a.name.localeCompare(b.name, 'vi', { numeric: true }));
    if (!list.length) return [];
    const free = list.filter((r) => r.tone === 'ok');
    const priced = (free.length ? free : list).filter((r) => r.price_vnd);
    const from = priced.length ? Math.min(...priced.map((r) => r.price_vnd!)) : null;
    const areas = new Set(list.map((r) => r.area_m2 ?? null));
    const area = areas.size === 1 ? [...areas][0] : null;
    const balcony = list.every((r) => (r.amenities ?? []).some((a) => /ban công/i.test(a)));
    const shared = extrasOf(list[0]).filter((e) => list.every((r) => extrasOf(r).includes(e)));
    const facts = [area ? `${area} m²` : null, balcony ? 'ban công' : null, ...shared.map(low)].filter(Boolean).join(', ');
    return [{
      key, name: KITCHEN[key].name, rooms: list, free: free.length, from,
      about: [facts ? `${facts.charAt(0).toUpperCase()}${facts.slice(1)}.` : null, KITCHEN[key].about].filter(Boolean).join(' '),
      cover: (free.find((r) => r.cover) ?? list.find((r) => r.cover))?.cover ?? null,
      varied: new Set(priced.map((r) => r.price_vnd)).size > 1,
      notes: list.filter((r) => r.price_vnd && r.price_vnd !== from).map((r) => ({ name: r.name, price: r.price_vnd!, extra: extrasOf(r).filter((e) => !shared.includes(e)).map(low).join(', ') || null })),
    }];
  }).sort((a, b) => Number(b.free > 0) - Number(a.free > 0));
}

/** Ảnh tòa nhà có sẵn trong mã nguồn (public/toa-nha), chụp dọc. */
const FACADE = { url: '/toa-nha/mat-dung.jpg', label: 'Mặt đứng tòa nhà Nhà 28, ban công tường vàng' };
const HALLWAY = { url: '/toa-nha/hanh-lang.jpg', label: 'Hành lang tường vàng có nắng' };
/** Ảnh bìa cũ trong trang quản lý: 408×306, 2/3 là bầu trời. Chủ nhà đặt ảnh bìa khác thì dùng ảnh của chủ nhà. */
const OLD_COVER = '1796884662742-521109ab';

export interface HomePhoto { url: string; label: string | null }

/**
 * Ảnh đầu trang chỉ dùng ảnh tòa nhà: mặt đứng, sân thượng, hành lang. Ảnh trong phòng đã có ở "Chọn loại phòng"
 * nên không lặp lại ở đầu trang hay mục "Không gian".
 */
export function heroPhotos<T extends HomePhoto>(photos: T[]): { cover: HomePhoto; side: HomePhoto[]; spaces: T[] } {
  const [first, ...others] = photos;
  const cover = first && !first.url.includes(OLD_COVER) ? first : FACADE;
  const rest = others.filter((p) => !/phòng ngủ|góc làm việc|bếp|phòng tắm/i.test(p.label ?? ''));
  const roof = rest.find((p) => /sân thượng/i.test(p.label ?? '')) ?? rest[0];
  return { cover, side: roof ? [roof, HALLWAY] : [HALLWAY], spaces: rest.filter((p) => p !== roof) };
}

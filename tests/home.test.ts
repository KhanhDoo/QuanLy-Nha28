import { describe, expect, it } from 'vitest';
import type { HomeRoom } from '@/lib/building';
import { heroPhotos, roomTypes, splitAbout } from '@/lib/home';

const ABOUT = 'Căn hộ yên tĩnh.\n\n• Phòng 25 m²\n• Camera 24/7, sân thượng\n• Thang máy và bãi xe vân tay: hoàn thiện giữa tháng 2/2027\n\n🎁 Giảm 2 triệu tháng đầu cho khách cọc trước 15/1/2027.';

describe('splitAbout', () => {
  it('tách đoạn đầu, bỏ dòng ưu đãi và tiện ích đang làm', () => {
    expect(splitAbout(ABOUT, new Date('2026-12-20T00:00:00Z'))).toEqual({ intro: 'Căn hộ yên tĩnh.', points: ['Phòng 25 m²', 'Camera 24/7, sân thượng'] });
  });
  it('không có gạch đầu dòng hoặc để trống', () => {
    expect(splitAbout('Một.\nHai.')).toEqual({ intro: 'Một. Hai.', points: [] });
    expect(splitAbout(null)).toEqual({ intro: '', points: [] });
  });
});

const room = (name: string, price_vnd: number | null, amenities: string[], o: Partial<HomeRoom> = {}): HomeRoom => ({ slug: name, name, price_vnd, amenities, area_m2: 25, cover: `${name}.jpg`, label: 'Còn trống', tone: 'ok', clickable: true, ...o });
const R = [room('101', 7_500_000, ['Ban công', 'Tách bếp']), room('203', 6_500_000, ['Ban công', 'Tủ đồ gỗ']), room('301', 8_000_000, ['Ban công', 'Tách bếp', 'Máy giặt riêng'])];

describe('roomTypes', () => {
  it('gom theo loại bếp, giá thấp nhất, ghi riêng phòng giá khác', () => {
    const [a, b] = roomTypes([...R].reverse());
    expect(a.rooms.map((r) => r.name)).toEqual(['101', '301']);
    expect([a.name, a.rooms.length, a.free, a.from, a.varied]).toEqual(['Phòng tách bếp', 2, 2, 7_500_000, true]);
    expect(a.notes).toEqual([{ name: '301', extra: 'máy giặt riêng', price: 8_000_000 }]);
    expect(b.about).toBe('25 m², ban công, tủ đồ gỗ. Bếp cùng không gian ngủ.');
    expect([b.from, b.varied, b.notes]).toEqual([6_500_000, false, []]);
  });
  it('giá "từ" chỉ tính phòng còn trống; loại hết phòng xuống sau', () => {
    const [x, y] = roomTypes([{ ...R[0], tone: 'wait' }, { ...R[1], tone: 'wait', price_vnd: null }, R[2]]);
    expect([x.key, x.free, x.from, x.cover]).toEqual(['tach', 1, 8_000_000, '301.jpg']);
    expect([y.key, y.free, y.from]).toEqual(['trong', 0, null]);
    expect(roomTypes([])).toEqual([]);
  });
});

describe('ảnh đầu trang', () => {
  it('ảnh trong phòng lên đầu trang, không lặp ở mục Không gian', () => {
    const p = ['Bìa', 'Lan can', 'Phòng ngủ', 'Góc làm việc', 'Sân thượng'].map((label) => ({ label }));
    const r = heroPhotos(p);
    expect(r.side.map((x) => x.label)).toEqual(['Phòng ngủ', 'Góc làm việc']);
    expect(r.spaces.map((x) => x.label)).toEqual(['Lan can', 'Sân thượng']);
    expect(heroPhotos(p.slice(0, 2))).toEqual({ side: [], spaces: [p[1]] });
    expect(heroPhotos([])).toEqual({ side: [], spaces: [] });
  });
});

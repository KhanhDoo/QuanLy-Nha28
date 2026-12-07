import { describe, expect, it } from 'vitest';
import { bentoShapes, cleanAmenities, homeRoomState, mapTiles, zaloLink, TILE } from '@/lib/building-shared';

/** Số ô (nửa hàng) mỗi kiểu chiếm trong lưới 2 cột. */
const cells = { tall: 2, wide: 2, small: 1 } as const;

describe('lưới ảnh "Không gian"', () => {
  it('đúng nhịp cao – nhỏ – nhỏ – rộng – nhỏ – nhỏ', () => expect(bentoShapes(6)).toEqual(['tall', 'small', 'small', 'wide', 'small', 'small']));
  it('không để ô trống với mọi số lượng ảnh', () => {
    for (let n = 0; n <= 20; n++) {
      const s = bentoShapes(n);
      expect(s).toHaveLength(n);
      expect(s.reduce((t, x) => t + cells[x], 0) % 2).toBe(0);
    }
  });
  it('một ảnh: trải hết hàng', () => expect(bentoShapes(1)).toEqual(['wide']));
  it('hai ảnh: hai ô nhỏ', () => expect(bentoShapes(2)).toEqual(['small', 'small']));
});

describe('ô bản đồ', () => {
  const t = mapTiles(10.7873787, 106.7702844);
  it('lưới 3×3 ô OpenStreetMap', () => {
    expect(t).toHaveLength(9);
    expect(t[4].url).toBe('https://tile.openstreetmap.org/16/52204/30792.png');
  });
  it('điểm ghim nằm trong ô giữa', () => {
    expect(t[4].left).toBeLessThanOrEqual(0); expect(t[4].left).toBeGreaterThan(-TILE);
    expect(t[4].top).toBeLessThanOrEqual(0); expect(t[4].top).toBeGreaterThan(-TILE);
  });
});

describe('Zalo', () => {
  it('số điện thoại → link', () => expect(zaloLink('090 123 4567')).toBe('https://zalo.me/0901234567'));
  it('+84 → 0', () => expect(zaloLink('+84901234567')).toBe('https://zalo.me/0901234567'));
  it('giữ link zalo.me', () => expect(zaloLink('https://zalo.me/g/abcdef')).toBe('https://zalo.me/g/abcdef'));
  it('từ chối link lạ', () => { expect(zaloLink('https://evil.example/zalo')).toBeNull(); expect(zaloLink('12345')).toBeNull(); });
  it('để trống', () => expect(zaloLink('  ')).toBeNull());
});

describe('trang chủ', () => {
  it('phòng đã thuê không hiện', () => expect(homeRoomState('da_thue')).toBeNull());
  it('phòng đang sửa: sắp trống, không bấm được', () => expect(homeRoomState('dang_sua')).toMatchObject({ label: 'Sắp trống', clickable: false }));
  it('phòng trống bấm được', () => expect(homeRoomState('trong')).toMatchObject({ tone: 'ok', clickable: true }));
  it('tiện ích lạ bị bỏ, giữ thứ tự danh mục', () => expect(cleanAmenities(['wifi', 'xyz', 'camera'])).toEqual(['camera', 'wifi']));
});

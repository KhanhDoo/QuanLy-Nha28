import { describe, expect, it } from 'vitest';
import { decodePendingHold, encodePendingHold, pickPath, resumePath } from '@/lib/booking/pending-hold';

const ID = '0b6f3c2e-8d1a-4c5b-9e7f-1a2b3c4d5e6f';

describe('giờ đã bấm trước khi đăng nhập', () => {
  it('AC-DATLICH-01.3 nhớ đúng phòng, giờ, ngày qua bước đăng nhập', () => {
    const p = { slug: 'phong-301', slotId: ID, day: '2027-01-08' };
    expect(decodePendingHold(encodePendingHold(p))).toEqual(p);
    expect(decodePendingHold(encodePendingHold({ ...p, day: '' }))).toEqual({ ...p, day: '' });
    expect(resumePath('phong-301')).toBe('/p/phong-301/chon-gio/giu');
    expect(pickPath('phong-301', '2027-01-08')).toBe('/p/phong-301/chon-gio?ngay=2027-01-08');
  });
  it('bỏ qua cookie hỏng hoặc bị sửa', () => {
    for (const bad of [undefined, '', 'phong-301', `phong-301|abc|`, `../x|${ID}|`, `phong-301|${ID}|8/1/2027`, `phong-301|${ID}|2027-01-08|thua`]) {
      expect(decodePendingHold(bad)).toBeNull();
    }
  });
});

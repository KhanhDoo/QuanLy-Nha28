import { describe, expect, it } from 'vitest';
import { bookingNote } from '@/lib/booking/note';
import { nearbySlots } from '@/lib/booking/nearby';
import type { SlotView } from '@/lib/booking/queries';
import { promoActive, firstMonthPrice, amenityIcon } from '@/lib/house';

const f = (o: Record<string, string>) => ({ get: (k: string) => o[k] ?? null });

describe('bookingNote', () => {
  it('gộp người ở, ngày dọn vào và ghi chú; bỏ ô số người đi xem cũ', () => {
    expect(bookingNote(f({ viewers: '2', adults: '2', kids: '1', move_in: '05/01/2027', note: 'Có chỗ để xe?' })))
      .toBe('Sẽ ở: 2 người lớn, 1 trẻ em · Dọn vào: 05/01/2027\nCó chỗ để xe?');
  });
  it('bỏ qua ô trống và giá trị lạ', () => {
    expect(bookingNote(f({ note: '  ' }))).toBe('');
    expect(bookingNote(f({ adults: '4', kids: '0', move_in: 'abc' }))).toBe('Sẽ ở: 4+ người lớn');
    expect(bookingNote(f({ move_in: '31/02/2027' }))).toBe('');
  });
});

describe('nearbySlots', () => {
  const s = (id: string, at: string, state = 'free') => ({ id, starts_at: new Date(at), state }) as SlotView;
  const list = [s('a', '2026-12-21T02:00:00Z'), s('b', '2026-12-22T03:00:00Z', 'held'), s('c', '2026-12-22T08:00:00Z'), s('d', '2026-12-23T02:00:00Z'), s('e', '2026-12-27T02:00:00Z')];
  it('lấy 3 giờ trống gần ngày đã chọn, bỏ giờ đang giữ, xếp theo thời gian', () => {
    expect(nearbySlots(list, '2026-12-22').map((x) => x.id)).toEqual(['a', 'c', 'd']);
  });
  it('không có ngày thì lấy các giờ sớm nhất', () => {
    expect(nearbySlots(list, '').map((x) => x.id)).toEqual(['a', 'c', 'd']);
    expect(nearbySlots([], '2026-12-22')).toEqual([]);
  });
});

describe('ưu đãi và ước tính', () => {
  it('hết ưu đãi sau ngày 15/1/2027 giờ Việt Nam', () => {
    expect(promoActive(new Date('2027-01-15T16:00:00Z'))).toBe(true);
    expect(promoActive(new Date('2027-01-15T17:00:01Z'))).toBe(false);
    // Giảm 2 triệu một lần: 203; 101 và 201; 301.
    const now = new Date('2026-12-22T00:00:00Z');
    expect([6_500_000, 7_500_000, 8_000_000].map((p) => firstMonthPrice(p, now))).toEqual([4_500_000, 5_500_000, 6_000_000]);
    expect(firstMonthPrice(null, now)).toBeNull();
    expect(firstMonthPrice(7_500_000, new Date('2027-02-01T00:00:00Z'))).toBeNull();
  });
  it('biểu tượng và tiền tháng', () => {
    expect(amenityIcon('Tủ lạnh')).toBe('fridge');
    expect(amenityIcon('Tủ đồ gỗ')).toBe('wardrobe');
    expect(amenityIcon('Máy giặt chung')).toBe('washer');
  });
});

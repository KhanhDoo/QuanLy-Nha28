import { describe, expect, it } from 'vitest';
import { bookingNote } from '@/lib/booking/note';
import { promoActive, promoPrice, amenityIcon, monthlyEstimate } from '@/lib/house';

const f = (o: Record<string, string>) => ({ get: (k: string) => o[k] ?? null });

describe('bookingNote', () => {
  it('gộp số người, ngày dọn vào và ghi chú', () => {
    expect(bookingNote(f({ viewers: '2', adults: '2', kids: '1', move_in: '2027-01-05', note: 'Có chỗ để xe?' })))
      .toBe('Đi xem: 2 người · Sẽ ở: 2 người lớn, 1 trẻ em · Dọn vào: 05/01/2027\nCó chỗ để xe?');
  });
  it('bỏ qua ô trống và giá trị lạ', () => {
    expect(bookingNote(f({ note: '  ' }))).toBe('');
    expect(bookingNote(f({ adults: '4', kids: '0', move_in: 'abc' }))).toBe('Sẽ ở: 4+ người lớn');
  });
});

describe('ưu đãi và ước tính', () => {
  it('hết ưu đãi sau ngày 15/1/2027 giờ Việt Nam', () => {
    expect(promoActive(new Date('2027-01-15T16:00:00Z'))).toBe(true);
    expect(promoActive(new Date('2027-01-15T17:00:01Z'))).toBe(false);
    expect(promoPrice(7_500_000, new Date('2026-12-18T00:00:00Z'))).toBe(7_000_000);
    expect(promoPrice(7_500_000, new Date('2027-02-01T00:00:00Z'))).toBeNull();
  });
  it('biểu tượng và tiền tháng', () => {
    expect(amenityIcon('Tủ lạnh')).toBe('fridge');
    expect(amenityIcon('Tủ đồ gỗ')).toBe('wardrobe');
    expect(amenityIcon('Máy giặt chung')).toBe('washer');
    expect(monthlyEstimate({ rent: 7_000_000, service: 100_000, waterPerPerson: 100_000, kwhPrice: 3_500, people: 2, kwh: 200 })).toBe(7_000_000 + 100_000 + 200_000 + 700_000);
  });
});

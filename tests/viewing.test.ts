import { describe, expect, it } from 'vitest';
import { amenityIcon, cleanDescription, estimate, kitchen, money, nearby, pickerDays, promoActive, promoDeadline, roomTitle, soonest, visitNote, zaloPhone } from '@/lib/viewing';
import type { SlotView } from '@/lib/booking/slots';

const fees = { price: 7_500_000, deposit: 7_500_000, kwh: 3500, water: 100_000, service: 100_000, internet: 0 };
const slot = (iso: string, state: SlotView['state'] = 'free'): SlotView => ({ id: iso, starts_at: new Date(iso), ends_at: new Date(iso), state });

describe('chi phí', () => {
  it('AC-PHONG-04.1 tháng đầu = 15.500.000 ₫', () => expect(money(estimate(fees, 2, 200, true).first)).toBe('15.500.000 ₫'));
  it('hết ưu đãi thì mọi tháng bằng nhau', () => {
    const e = estimate(fees, 2, 200, false);
    expect(e.promoMonth).toBe(e.regular);
    expect(e.regular).toBe(8_500_000);
  });
});

describe('ưu đãi', () => {
  it('còn tới hết ngày 14/1/2027, tắt từ 0 giờ 15/1 giờ Việt Nam', () => {
    expect(promoActive(new Date('2027-01-14T16:59:00Z'))).toBe(true);
    expect(promoActive(new Date('2027-01-14T17:00:00Z'))).toBe(false);
  });
  it('hiện ngày gọn', () => expect(promoDeadline()).toBe('15/1/2027'));
});

describe('thông tin phòng', () => {
  const r = (amenities: string[], description: string | null = null) => ({ name: 'Phòng 201', amenities, description });
  it('tên kèm loại bếp và ban công', () => expect(roomTitle(r(['Ban công', 'Tách bếp']))).toBe('Phòng 201 · Tách bếp, có ban công'));
  it('đọc loại bếp từ mô tả', () => expect(kitchen(r([], '• Bếp trong phòng: bếp từ'))).toBe('Bếp trong phòng'));
  it('không có dữ liệu thì không tự đoán', () => expect(roomTitle(r([]))).toBe('Phòng 201'));
  it('bỏ dòng ưu đãi lặp trong mô tả', () => expect(cleanDescription('🎁 Giảm 500k\nPhòng 25 m²')).toBe('Phòng 25 m²'));
  it('icon tiện ích', () => {
    expect(['Máy lạnh', 'Nước nóng lạnh', 'Tủ lạnh', 'Tủ đồ gỗ', 'Máy giặt riêng', 'Lạ hoắc'].map(amenityIcon)).toEqual(['snow', 'tap', 'fridge', 'closet', 'washer', 'check']);
  });
});

describe('chọn giờ', () => {
  const now = new Date('2026-12-18T03:00:00Z'); // 10:00 thứ Sáu
  const slots = [slot('2026-12-18T11:00:00Z', 'held'), slot('2026-12-19T02:00:00Z'), slot('2026-12-19T07:00:00Z'), slot('2026-12-20T11:00:00Z')];
  it('gom theo ngày và buổi, đếm giờ trống', () => {
    const d = pickerDays(slots, now);
    expect(d).toHaveLength(7);
    expect(d[0]).toMatchObject({ name: 'Hôm nay', date: '18/12', free: 0 });
    expect(d[1].slots.map((s) => [s.time, s.part])).toEqual([['09:00', 'Sáng'], ['14:00', 'Chiều']]);
    expect(d[2].slots[0].part).toBe('Tối');
  });
  it('giữ ngày thứ 8 khi ngày đó có giờ', () => expect(pickerDays([slot('2026-12-25T02:00:00Z')], now)).toHaveLength(8));
  it('giờ trống gần nhất bỏ qua giờ đang giữ', () => expect(soonest(pickerDays(slots, now))).toBe('Thứ Bảy, 09:00'));
  it('không còn giờ', () => expect(soonest(pickerDays([], now))).toBeNull());
  it('gợi ý giờ gần ngày vừa chọn', () => expect(nearby(slots, '2026-12-20', 1)[0].id).toBe('2026-12-20T11:00:00Z'));
});

describe('ghi chú gửi quản lý', () => {
  const form = (o: Record<string, string>) => { const f = new FormData(); Object.entries(o).forEach(([k, v]) => f.set(k, v)); return f; };
  it('ghép đủ thông tin', () => expect(visitNote(form({ visitors: '2', adults: '2', kids: '1', move_in: '25/12/2026', note: 'Có xe máy' })))
    .toBe('Đi xem: 2 người · Sẽ ở: 2 người lớn + 1 trẻ em · Muốn dọn vào: 25/12/2026\nCó xe máy'));
  it('bỏ giá trị lạ', () => expect(visitNote(form({ visitors: '99', adults: '<b>', move_in: '31/02/2027' }))).toBe(''));
});

it('số Zalo của tòa nhà', () => { expect(zaloPhone('https://zalo.me/0901234567')).toBe('0901234567'); expect(zaloPhone('https://zalo.me/g/abc')).toBeNull(); });

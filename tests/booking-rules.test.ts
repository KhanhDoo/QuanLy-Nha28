import { describe, expect, it } from 'vitest';
import { computeSlotViews } from '@/lib/booking/slots';
import { bookableDays, dayKey, fmtDate, fmtDay, fmtIsoDate, fmtTime, formatVnd, parseVnDate } from '@/lib/booking/time';
import { bookingErrorCode, bookingErrorMessage } from '@/lib/booking/errors';

const now = new Date('2026-12-01T01:00:00Z'); // 08:00 giờ Việt Nam
const slot = (id: string, iso: string) => ({ id, starts_at: iso, ends_at: new Date(new Date(iso).getTime() + 3600_000).toISOString() });

describe('Khung giờ khách thấy (BR-08 – BR-11)', () => {
  const slots = [
    slot('qua-som', '2026-12-01T03:00:00Z'), // 10:00 hôm nay: chưa đủ 4 giờ
    slot('trong', '2026-12-01T06:30:00Z'), // 13:30
    slot('giu', '2026-12-01T08:00:00Z'),
    slot('chot', '2026-12-01T09:30:00Z'),
    slot('giu-het-han', '2026-12-01T11:00:00Z'),
    slot('cua-toi', '2026-12-02T03:00:00Z'),
    slot('qua-xa', '2026-12-09T03:00:00Z'),
  ];
  const bookings = [
    { slot_id: 'giu', customer_id: 'khac', status: 'holding', hold_expires_at: '2026-12-01T01:10:00Z' },
    { slot_id: 'chot', customer_id: 'khac', status: 'confirmed', hold_expires_at: null },
    { slot_id: 'giu-het-han', customer_id: 'khac', status: 'holding', hold_expires_at: '2026-12-01T00:59:00Z' },
    { slot_id: 'cua-toi', customer_id: 'toi', status: 'confirmed', hold_expires_at: null },
  ];
  const v = computeSlotViews(slots, bookings, 'toi', now);
  const byId = Object.fromEntries(v.map((s) => [s.id, s.state]));

  it('ẩn giờ chưa đủ 4 giờ và quá 7 ngày', () => {
    expect(byId['qua-som']).toBeUndefined();
    expect(byId['qua-xa']).toBeUndefined();
  });
  it('ẩn giờ người khác đã chốt', () => expect(byId['chot']).toBeUndefined());
  it('giờ người khác đang giữ hiện "Đang có người chọn"', () => expect(byId['giu']).toBe('held'));
  it('giữ chỗ quá 15 phút thì giờ trống trở lại', () => expect(byId['giu-het-han']).toBe('free'));
  it('đánh dấu giờ của chính khách', () => expect(byId['cua-toi']).toBe('mine'));
  it('sắp theo thời gian', () => expect(v.map((s) => s.id)).toEqual(['trong', 'giu', 'giu-het-han', 'cua-toi']));
});

describe('Hiển thị theo giờ Việt Nam', () => {
  it('định dạng giờ, ngày, tiền', () => {
    expect(fmtTime(new Date('2026-12-01T06:30:00Z'))).toBe('13:30');
    expect(fmtDay(new Date('2026-12-01T06:30:00Z'))).toBe('Thứ Ba, 01/12/2026');
    expect(fmtDate(new Date('2026-12-31T18:00:00Z'))).toBe('01/01/2027'); // 01:00 VN ngày 01/01
    expect(fmtIsoDate('2026-12-05')).toBe('05/12/2026');
    expect(parseVnDate('05/12/2026')).toBe('2026-12-05');
    expect(parseVnDate('31/02/2026')).toBeNull();
    expect(parseVnDate('12/2026')).toBeNull();
    expect(dayKey(new Date('2026-11-30T18:00:00Z'))).toBe('2026-12-01'); // 01:00 sáng 1/12 giờ VN
    expect(formatVnd(3500000)).toMatch(/^3\.500\.000 đ$/);
  });
  it('liệt kê 8 ngày từ hôm nay (khung 7 ngày)', () => {
    const d = bookableDays(now).map(dayKey);
    expect(d[0]).toBe('2026-12-01');
    expect(d).toHaveLength(8);
    expect(d[7]).toBe('2026-12-08');
  });
});

describe('Thông báo lỗi', () => {
  it('đổi mã lỗi cơ sở dữ liệu thành câu cho khách', () => {
    expect(bookingErrorCode('SLOT_TAKEN')).toBe('SLOT_TAKEN');
    expect(bookingErrorCode('P0001: CUSTOMER_ACTIVE_LIMIT')).toBe('CUSTOMER_ACTIVE_LIMIT');
    expect(bookingErrorCode('lỗi lạ')).toBe('UNKNOWN');
    expect(bookingErrorMessage('UNKNOWN')).toMatch(/thử lại/);
  });
});

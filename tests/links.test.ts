import { describe, expect, it } from 'vitest';
import { googleCalendarUrl, icsFile, mapsUrl } from '@/lib/booking/links';

const e = { title: 'Xem Phòng 302', start: new Date('2026-12-01T02:00:00Z'), end: new Date('2026-12-01T03:00:00Z'), details: 'Ghi chú, có dấu; phẩy', location: '12 Lê Lợi, Q.1', uid: 'abc@nha28' };

describe('liên kết lịch', () => {
  it('Google Calendar dùng giờ UTC', () => {
    const u = new URL(googleCalendarUrl(e));
    expect(u.searchParams.get('dates')).toBe('20261201T020000Z/20261201T030000Z');
    expect(u.searchParams.get('location')).toBe('12 Lê Lợi, Q.1');
  });
  it('tệp .ics hợp lệ, thoát ký tự đặc biệt, có nhắc trước 1 giờ', () => {
    const s = icsFile(e, new Date('2026-11-29T00:00:00Z'));
    expect(s).toContain('DTSTART:20261201T020000Z');
    expect(s).toContain(String.raw`DESCRIPTION:Ghi chú\, có dấu\; phẩy`);
    expect(s).toContain('TRIGGER:-PT1H');
    expect(s.split('\r\n')[0]).toBe('BEGIN:VCALENDAR');
  });
  it('chỉ đường', () => expect(mapsUrl('12 Lê Lợi')).toBe('https://www.google.com/maps/search/?api=1&query=12%20L%C3%AA%20L%E1%BB%A3i'));
});

/** Liên kết tiện ích cho khách: thêm vào lịch (Google / tệp .ics) và chỉ đường (Google Maps). */
export interface CalEvent { title: string; start: Date; end: Date; details?: string; location?: string | null; uid?: string }

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

export function googleCalendarUrl(e: CalEvent): string {
  const p = new URLSearchParams({ action: 'TEMPLATE', text: e.title, dates: `${stamp(e.start)}/${stamp(e.end)}`, details: e.details ?? '', ctz: 'Asia/Ho_Chi_Minh' });
  if (e.location) p.set('location', e.location);
  return `https://calendar.google.com/calendar/render?${p}`;
}

const icsEscape = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/[,;]/g, (c) => `\\${c}`);

/** Tệp lịch chuẩn iCalendar: mở được bằng Lịch iPhone, Outlook, Google. Có nhắc trước 1 giờ. */
export function icsFile(e: CalEvent, now = new Date()): string {
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nha 28//Dat lich xem phong//VI', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${e.uid ?? `${stamp(e.start)}@nha28`}`,
    `DTSTAMP:${stamp(now)}`, `DTSTART:${stamp(e.start)}`, `DTEND:${stamp(e.end)}`,
    `SUMMARY:${icsEscape(e.title)}`,
    ...(e.details ? [`DESCRIPTION:${icsEscape(e.details)}`] : []),
    ...(e.location ? [`LOCATION:${icsEscape(e.location)}`] : []),
    'BEGIN:VALARM', 'TRIGGER:-PT1H', 'ACTION:DISPLAY', `DESCRIPTION:${icsEscape(e.title)}`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
}

export const mapsUrl = (address: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

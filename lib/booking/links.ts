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

export interface MapPlace { address: string | null; map_url?: string | null; map_lat?: number | null; map_lng?: number | null }

/** Mở Google Maps: ưu tiên đúng địa điểm chủ nhà đã ghim, không thì tìm theo địa chỉ. */
export const placeUrl = (r: MapPlace) => r.map_url || (r.map_lat != null && r.map_lng != null ? `https://www.google.com/maps/search/?api=1&query=${r.map_lat},${r.map_lng}` : r.address ? mapsUrl(r.address) : null);

/** Nút "Chỉ đường": mở thẳng phần dẫn đường tới đúng điểm ghim; chưa có toạ độ thì mở địa điểm. */
export const directionsUrl = (r: MapPlace) =>
  r.map_lat != null && r.map_lng != null ? `https://www.google.com/maps/dir/?api=1&destination=${r.map_lat},${r.map_lng}` : placeUrl(r);

/** Bản đồ nhúng (không cần khoá API). */
export const placeEmbed = (r: MapPlace) => {
  const q = r.map_lat != null && r.map_lng != null ? `${r.map_lat},${r.map_lng}` : r.address;
  return q ? `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=17&hl=vi&output=embed` : null;
};

/** Lấy toạ độ từ đường liên kết Google Maps (ưu tiên vị trí ghim !3d…!4d…, rồi @lat,lng, rồi ?q=lat,lng). */
export function coordsFromMapsUrl(url: string): { lat: number; lng: number } | null {
  const tries = [/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/, /@(-?\d+\.\d+),(-?\d+\.\d+)/, /[?&](?:q|query|ll)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/];
  for (const re of tries) {
    const m = re.exec(decodeURIComponent(url));
    if (m) { const lat = Number(m[1]), lng = Number(m[2]); if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) return { lat, lng }; }
  }
  return null;
}

/** Mọi giờ hiển thị theo giờ Việt Nam. */
export const TZ = 'Asia/Ho_Chi_Minh';
const WEEKDAY = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

function parts(d: Date) {
  const p = new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23',
  }).formatToParts(d);
  const get = (t: string) => p.find((x) => x.type === t)!.value;
  const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  return { y: get('year'), m: get('month'), d: get('day'), hh: get('hour'), mm: get('minute'), wd };
}

/** "13:30" */
export const fmtTime = (d: Date) => { const p = parts(d); return `${p.hh}:${p.mm}`; };
/** "Thứ Ba, 01/12" */
export const fmtDay = (d: Date) => { const p = parts(d); return `${WEEKDAY[p.wd]}, ${p.d}/${p.m}`; };
/** "T3" và "01" cho ô chọn ngày */
export const dayChip = (d: Date) => { const p = parts(d); return { short: SHORT[p.wd], num: p.d }; };
/** Khoá ngày theo giờ Việt Nam: "2026-12-01" */
export const dayKey = (d: Date) => { const p = parts(d); return `${p.y}-${p.m}-${p.d}`; };
/** Giờ (0–23) theo giờ Việt Nam */
export const localHour = (d: Date) => Number(parts(d).hh);

/** Các ngày từ hôm nay tới hết khung 7 ngày (BR-11), mỗi ngày đại diện bằng 12:00 trưa giờ Việt Nam. */
export function bookableDays(now: Date): Date[] {
  const out: Date[] = [];
  const [y, m, d] = dayKey(now).split('-').map(Number);
  for (let i = 0; i <= 7; i++) out.push(new Date(Date.UTC(y, m - 1, d + i, 5, 0, 0))); // 12:00 VN = 05:00 UTC
  return out;
}

export const BOOKING_MIN_LEAD_MS = 4 * 60 * 60 * 1000; // BR-10
export const BOOKING_MAX_AHEAD_MS = 7 * 24 * 60 * 60 * 1000; // BR-11
export const HOLD_MS = 15 * 60 * 1000; // BR-09
export const CHANGE_CUTOFF_MS = 2 * 60 * 60 * 1000; // BR-20, BR-23

export function isInBookingWindow(start: Date, now: Date): boolean {
  const t = start.getTime() - now.getTime();
  return t >= BOOKING_MIN_LEAD_MS && t <= BOOKING_MAX_AHEAD_MS;
}

export const formatVnd = (n: number | null | undefined) =>
  n == null ? '—' : `${new Intl.NumberFormat('vi-VN').format(n)} đ`;

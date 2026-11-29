/** Lịch theo tháng (QL-10). Giờ Việt Nam cố định UTC+7, không có giờ mùa hè. */
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

export function parseMonth(s: string | undefined, now: Date): { y: number; m: number } {
  const mm = /^(\d{4})-(\d{2})$/.exec(s ?? '');
  if (mm && +mm[2] >= 1 && +mm[2] <= 12) return { y: +mm[1], m: +mm[2] };
  const vn = new Date(now.getTime() + VN_OFFSET_MS);
  return { y: vn.getUTCFullYear(), m: vn.getUTCMonth() + 1 };
}

export const monthKey = (y: number, m: number) => `${y}-${String(m).padStart(2, '0')}`;
export const shiftMonth = (y: number, m: number, d: number) => { const t = new Date(Date.UTC(y, m - 1 + d, 1)); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1 }; };

/** Khoảng thời gian UTC của cả tháng theo giờ Việt Nam. */
export function monthRange(y: number, m: number): { from: Date; to: Date } {
  return { from: new Date(Date.UTC(y, m - 1, 1) - VN_OFFSET_MS), to: new Date(Date.UTC(y, m, 1) - VN_OFFSET_MS) };
}

/** Lưới các tuần (thứ Hai đầu tuần); ô ngoài tháng là null. Mỗi ô là khoá ngày "YYYY-MM-DD". */
export function monthGrid(y: number, m: number): (string | null)[][] {
  const first = new Date(Date.UTC(y, m - 1, 1));
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (first.getUTCDay() + 6) % 7;
  const cells: (string | null)[] = Array(lead).fill(null);
  for (let d = 1; d <= days; d++) cells.push(`${monthKey(y, m)}-${String(d).padStart(2, '0')}`);
  while (cells.length % 7) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** "2026-12-03" + "09:30" (giờ VN) → Date UTC. */
export function vnDateTime(day: string, hhmm: string): Date | null {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day); const t = /^(\d{2}):(\d{2})$/.exec(hhmm);
  if (!d || !t) return null;
  return new Date(Date.UTC(+d[1], +d[2] - 1, +d[3], +t[1], +t[2]) - VN_OFFSET_MS);
}

export const MONTH_NAMES = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];

/** Nội dung và phép tính cho luồng khách xem phòng (dùng chung máy chủ + trình duyệt, không đụng cơ sở dữ liệu). */
import { bookableDays, dayKey, fmtDay, fmtIsoDate, fmtTime, localHour, parseVnDate } from './booking/time';
import type { SlotView } from './booking/slots';

/** Nội quy và điều kiện chung của nhà. Nguồn: thong-tin-goc.md (thư mục Nha28). */
export const HOUSE = {
  capacity: 'Tối đa 2 người lớn + 1 trẻ em',
  pets: 'Không nuôi thú cưng',
  safety: 'Camera 24/7 ở khu vực chung, hệ thống PCCC.',
  changes: 'Miễn phí trước giờ xem 2 tiếng. Tối đa 2 lần đổi.',
  /** Tiện ích chưa xong: không được ghi là đã có. Xong thì xoá khỏi danh sách này. */
  unfinished: [
    { key: 'thang_may', label: 'Thang máy', icon: 'lift' },
    { key: 'van_tay', label: 'Bãi xe ra vào bằng vân tay', icon: 'finger' },
  ],
  unfinishedNote: 'dự kiến giữa tháng 2/2027',
};

/** Ưu đãi đang chạy. Tự tắt từ 0 giờ ngày hết hạn (giờ Việt Nam). */
export const PROMO = { discount: 500_000, months: 3, deadline: '2027-01-15' };
export const promoActive = (now: Date) => dayKey(now) < PROMO.deadline;
export const promoDeadline = () => fmtIsoDate(PROMO.deadline).replace(/^0/, '').replace('/0', '/');

export const money = (n: number) => `${new Intl.NumberFormat('vi-VN').format(n)} ₫`;

export interface Fees { price: number; deposit: number; kwh: number; water: number; service: number; internet: number }

/** Ước tính tiền: tháng đầu (gồm cọc), các tháng ưu đãi còn lại, và các tháng sau đó. */
export function estimate(f: Fees, people: number, kwh: number, promo: boolean) {
  const regular = f.price + f.service + f.internet + f.water * people + f.kwh * kwh;
  const promoMonth = regular - (promo ? PROMO.discount : 0);
  return { first: promoMonth + f.deposit, promoMonth, regular };
}

interface RoomText { name: string; amenities: string[]; description: string | null }

const has = (r: RoomText, re: RegExp) => r.amenities.some((a) => re.test(a));

/** Loại bếp, đọc từ tiện ích hoặc mô tả chủ nhà đã nhập. */
export function kitchen(r: RoomText): 'Tách bếp' | 'Bếp trong phòng' | null {
  const text = [...r.amenities, r.description ?? ''].join('\n');
  if (/tách bếp|bếp tách/i.test(text)) return 'Tách bếp';
  if (/bếp trong phòng/i.test(text)) return 'Bếp trong phòng';
  return null;
}

export function roomTitle(r: RoomText): string {
  const tail = [kitchen(r), has(r, /ban công/i) ? 'có ban công' : null].filter(Boolean).join(', ');
  return tail ? `${r.name} · ${tail}` : r.name;
}

export function highlights(r: RoomText): { icon: string; title: string; text: string }[] {
  const out = [];
  if (kitchen(r) === 'Tách bếp') out.push({ icon: 'stove', title: 'Bếp tách khỏi chỗ ngủ', text: 'Nấu ăn không ám mùi vào chăn gối.' });
  if (has(r, /ban công/i)) out.push({ icon: 'sun', title: 'Ban công riêng', text: 'Mở cửa là có gió và nắng.' });
  out.push({ icon: 'cal', title: 'Tự chọn giờ xem', text: 'Mỗi buổi 60 phút. Chốt lịch ngay trên web, không phải nhắn chờ.' });
  return out;
}

/** Dòng 🎁 trong mô tả lặp lại khối ưu đãi (hoặc đã hết hạn) nên bỏ khỏi phần mô tả. */
export const cleanDescription = (s: string | null) =>
  (s ?? '').split('\n').filter((l) => !/^\s*🎁/u.test(l)).join('\n').trim();

const ICONS: [RegExp, string][] = [
  [/ban công/i, 'balcony'], [/giặt/i, 'washer'], [/tủ lạnh/i, 'fridge'], [/bếp/i, 'stove'], [/lạnh$|điều ho[àa]/i, 'snow'],
  [/nước nóng|bồn rửa/i, 'tap'], [/quạt/i, 'fan'], [/giường/i, 'bed'], [/tủ/i, 'closet'], [/bàn/i, 'desk'], [/wifi|internet/i, 'wifi'], [/cửa kính|nắng/i, 'sun'],
];
export function amenityIcon(label: string): string {
  if (/nước nóng/i.test(label)) return 'tap';
  return ICONS.find(([re]) => re.test(label))?.[1] ?? 'check';
}

export interface PickerSlot { id: string; time: string; state: SlotView['state']; part: 'Sáng' | 'Chiều' | 'Tối' }
export interface PickerDay { key: string; name: string; date: string; full: string; free: number; slots: PickerSlot[] }

const shortDate = (d: Date) => { const [, m, day] = dayKey(d).split('-'); return `${Number(day)}/${Number(m)}`; };
const weekday = (d: Date) => fmtDay(d).split(',')[0];

/** Gom khung giờ theo ngày cho dải chọn ngày. Ngày cuối khung 7 ngày mà không có giờ thì bỏ. */
export function pickerDays(slots: SlotView[], now: Date): PickerDay[] {
  const days = bookableDays(now).map((d, i) => {
    const list = slots.filter((s) => dayKey(s.starts_at) === dayKey(d)).map((s): PickerSlot => {
      const h = localHour(s.starts_at);
      return { id: s.id, time: fmtTime(s.starts_at), state: s.state, part: h < 12 ? 'Sáng' : h < 18 ? 'Chiều' : 'Tối' };
    });
    return { key: dayKey(d), name: i ? weekday(d) : 'Hôm nay', date: shortDate(d), full: fmtDay(d), free: list.filter((s) => s.state !== 'held').length, slots: list };
  });
  return days[7]?.slots.length ? days : days.slice(0, 7);
}

/** "Thứ Sáu, 17:00" cho giờ trống sớm nhất; null khi tuần này chưa mở giờ. */
export function soonest(days: PickerDay[]): string | null {
  for (const d of days) { const s = d.slots.find((x) => x.state !== 'held'); if (s) return `${d.name}, ${s.time}`; }
  return null;
}

/** Vài giờ trống gần ngày khách vừa chọn nhất, để gợi ý khi giờ đó vừa bị người khác lấy. */
export function nearby(slots: SlotView[], day: string, n = 3): SlotView[] {
  const noon = new Date(`${day}T05:00:00Z`).getTime();
  const free = slots.filter((s) => s.state === 'free');
  if (Number.isNaN(noon)) return free.slice(0, n);
  return [...free].sort((a, b) => Math.abs(+a.starts_at - noon) - Math.abs(+b.starts_at - noon)).slice(0, n).sort((a, b) => +a.starts_at - +b.starts_at);
}

const PEOPLE = /^[1-4]$/;
/** Ghép thông tin buổi xem vào ghi chú gửi quản lý (chưa có cột riêng trong cơ sở dữ liệu). Giá trị lạ thì bỏ qua. */
export function visitNote(form: FormData): string {
  const v = (k: string) => String(form.get(k) ?? '').trim();
  const out: string[] = [];
  if (PEOPLE.test(v('visitors'))) out.push(`Đi xem: ${v('visitors')} người`);
  if (PEOPLE.test(v('adults'))) {
    const kids = v('kids') === '1' ? ' + 1 trẻ em' : v('kids') === '2' ? ' + từ 2 trẻ em' : '';
    out.push(`Sẽ ở: ${v('adults') === '4' ? 'từ 4' : v('adults')} người lớn${kids}`);
  }
  const move = fmtIsoDate(parseVnDate(v('move_in')));
  if (move) out.push(`Muốn dọn vào: ${move}`);
  return [out.join(' · '), v('note').slice(0, 500)].filter(Boolean).join('\n');
}

/** Số điện thoại từ link zalo.me/0xxxxxxxxx của tòa nhà. */
export const zaloPhone = (url: string | null | undefined) => /zalo\.me\/(0\d{9})$/.exec(url ?? '')?.[1] ?? null;

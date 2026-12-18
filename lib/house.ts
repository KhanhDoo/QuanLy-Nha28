/**
 * Thông tin cố định của Nhà 28 dùng ở trang phòng và các bước đặt lịch.
 * Sửa ở đây là đổi trên mọi trang. Ưu đãi và tiện ích "đang hoàn thiện" tự ẩn khi quá hạn.
 */

/** Ưu đãi: giảm mỗi tháng trong vài tháng đầu cho khách đặt cọc trước hạn. Hết hạn (sau ngày `until`) thì tự ẩn. */
export const PROMO = { off_vnd: 500_000, months: 3, until: '2027-01-15', untilLabel: '15/1/2027' } as const;

const endOfDayVn = (iso: string) => new Date(`${iso}T23:59:59+07:00`).getTime();

export const promoActive = (now = new Date()) => now.getTime() <= endOfDayVn(PROMO.until);
/** Giá sau ưu đãi (null nếu không có ưu đãi hoặc chưa có giá). */
export const promoPrice = (price: number | null | undefined, now = new Date()) =>
  price != null && promoActive(now) ? Math.max(0, price - PROMO.off_vnd) : null;

/** Số người ở tối đa mỗi phòng. */
export const OCCUPANCY = { adults: 2, children: 1, label: 'Tối đa 2 người lớn + 1 trẻ em' } as const;
export const NO_PETS = true;

/** Tiện ích tòa nhà đang làm, hiện "Đang hoàn thiện". Tự ẩn sau ngày `hideAfter`. */
export const UPCOMING = {
  items: [{ icon: 'lift', label: 'Thang máy' }, { icon: 'finger', label: 'Bãi xe ra vào bằng vân tay' }],
  eta: 'giữa tháng 2/2027',
  hideAfter: '2027-03-15',
} as const;
export const upcomingActive = (now = new Date()) => now.getTime() <= endOfDayVn(UPCOMING.hideAfter);

/** Chọn biểu tượng cho tiện ích phòng (chữ do chủ nhà nhập) theo từ khoá. */
export function amenityIcon(label: string): string {
  const s = label.toLowerCase();
  const rules: [RegExp, string][] = [
    [/ban công/, 'balcony'], [/tủ lạnh/, 'fridge'], [/máy lạnh|điều hoà|điều hòa/, 'snow'], [/giặt/, 'washer'],
    [/bếp/, 'stove'], [/bồn rửa|chậu rửa|lavabo/, 'sink'], [/giường|nệm/, 'bed'], [/tủ/, 'wardrobe'], [/bàn/, 'desk'],
    [/nóng|bình nước/, 'fire'], [/wifi|internet|mạng/, 'wifi'], [/cửa sổ|kính|nắng/, 'sun'], [/xe/, 'scooter'],
  ];
  return rules.find(([r]) => r.test(s))?.[1] ?? 'check';
}

/** Ước tính tiền một tháng: tiền phòng + dịch vụ + nước theo người + điện theo số kWh. */
export function monthlyEstimate(o: { rent: number; service: number; waterPerPerson: number; kwhPrice: number; people: number; kwh: number }) {
  return o.rent + o.service + o.waterPerPerson * o.people + o.kwhPrice * o.kwh;
}

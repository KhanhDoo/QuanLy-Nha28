/**
 * Đường quay lại trang chọn giờ sau khi khách đăng nhập (US-DATLICH-01, AC-DATLICH-01.3).
 * Khách xem và chọn giờ không cần đăng nhập; bấm giữ giờ mới phải đăng nhập. Sau đăng nhập khách về
 * `/p/<slug>/chon-gio?ngay=<ngày>&gio=<mã giờ>`: trang hiện sẵn giờ đã chọn với nút "Giữ giờ này" (POST),
 * không tự giữ bằng GET để tránh tác dụng phụ khi chỉ mở link.
 */

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const SLOT_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG = /^[a-z0-9-]{1,80}$/i;

/** Ngày dạng yyyy-mm-dd hợp lệ, không thì null. */
export function cleanDay(v: string | null | undefined): string | null {
  return v && DAY.test(v) ? v : null;
}

/** Mã giờ (UUID) hợp lệ, không thì null. */
export function cleanSlotId(v: string | null | undefined): string | null {
  return v && SLOT_ID.test(v) ? v.toLowerCase() : null;
}

/** Trang chọn giờ của phòng, kèm ngày và giờ đã chọn nếu hợp lệ. Giá trị lạ bị bỏ, slug lạ thì về trang chủ. */
export function pickReturnPath(slug: string, day?: string | null, slotId?: string | null): string {
  if (!SLUG.test(slug)) return '/';
  const p = new URLSearchParams();
  const d = cleanDay(day);
  const g = cleanSlotId(slotId);
  if (d) p.set('ngay', d);
  if (g) p.set('gio', g);
  const q = p.toString();
  return `/p/${slug}/chon-gio${q ? `?${q}` : ''}`;
}

/**
 * Giờ khách đã bấm khi chưa đăng nhập (US-DATLICH-01, AC-DATLICH-01.3).
 * Lưu trong cookie để sau khi đăng nhập, `/p/[slug]/chon-gio/giu` tự giữ đúng giờ đó.
 * Chỉ form POST trên trang chọn giờ mới đặt được cookie này, nên một link lạ không thể giữ giờ thay khách.
 */
export const PENDING_HOLD_COOKIE = 'giu_gio';
/** Đủ cho một lần đăng nhập (kể cả chờ mã SMS hoặc Telegram). */
export const PENDING_HOLD_MAX_AGE = 30 * 60;

export interface PendingHold { slug: string; slotId: string; day: string }

const SLUG = /^[a-z0-9-]{1,80}$/i;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DAY = /^(\d{4}-\d{2}-\d{2})?$/;

export function encodePendingHold(p: PendingHold): string {
  return [p.slug, p.slotId, p.day].join('|');
}

export function decodePendingHold(raw: string | null | undefined): PendingHold | null {
  const [slug, slotId, day = '', ...rest] = (raw ?? '').split('|');
  if (rest.length || !SLUG.test(slug ?? '') || !UUID.test(slotId ?? '') || !DAY.test(day)) return null;
  return { slug, slotId, day };
}

/** Trang chọn giờ, có giữ ngày đang xem. */
export const pickPath = (slug: string, day = '') => `/p/${encodeURIComponent(slug)}/chon-gio${day ? `?ngay=${day}` : ''}`;
/** Nơi quay về sau đăng nhập để tự giữ giờ đã bấm. */
export const resumePath = (slug: string) => `/p/${encodeURIComponent(slug)}/chon-gio/giu`;

'use client';

/**
 * Gửi sự kiện tới Meta Pixel và PostHog (nếu đã nạp). Chưa cấu hình thì không làm gì.
 * Tên sự kiện PostHog: tiếng Anh, snake_case. Sự kiện chuẩn Meta: PageView, ViewContent, Schedule, Lead…
 */
type Fbq = (...a: unknown[]) => void;
type PH = { capture: (e: string, p?: Record<string, unknown>) => void };
const w = () => (typeof window === 'undefined' ? null : (window as unknown as { fbq?: Fbq; posthog?: PH }));

export function pageview() {
  const x = w();
  x?.fbq?.('track', 'PageView');
  x?.posthog?.capture('$pageview');
}

export function track(event: string, props: Record<string, unknown> = {}, meta?: { name: string; custom?: boolean; eventId?: string }) {
  const x = w();
  if (!x) return;
  x.posthog?.capture(event, props);
  if (meta && x.fbq) x.fbq(meta.custom ? 'trackCustom' : 'track', meta.name, props, meta.eventId ? { eventID: meta.eventId } : undefined);
}

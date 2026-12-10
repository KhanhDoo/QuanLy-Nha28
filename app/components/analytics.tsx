'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { COOKIE_DAYS, COOKIE_FIRST, COOKIE_LAST, touchFrom } from '@/lib/attribution';
import { pageview } from '@/lib/track';

const PIXEL = process.env.NEXT_PUBLIC_META_PIXEL_ID;
const PH_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const PH_HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com';

const setCookie = (k: string, v: string) => { document.cookie = `${k}=${encodeURIComponent(v)}; Max-Age=${COOKIE_DAYS * 86400}; Path=/; SameSite=Lax; Secure`; };
const hasCookie = (k: string) => document.cookie.split('; ').some((c) => c.startsWith(`${k}=`));

/** Nạp Meta Pixel (tương đương đoạn mã chuẩn của Meta), chỉ khi đã đặt NEXT_PUBLIC_META_PIXEL_ID. */
type FbqFn = { (...a: unknown[]): void; callMethod?: (...a: unknown[]) => void; queue: unknown[][]; loaded: boolean; version: string; push: unknown };
function loadPixel(id: string) {
  const w = window as unknown as { fbq?: FbqFn; _fbq?: FbqFn };
  if (w.fbq) return;
  const fbq: FbqFn = Object.assign((...args: unknown[]) => { if (fbq.callMethod) fbq.callMethod(...args); else fbq.queue.push(args); },
    { queue: [] as unknown[][], loaded: true, version: '2.0', push: null as unknown });
  fbq.push = fbq;
  w.fbq = fbq; w._fbq = fbq;
  const s = document.createElement('script');
  s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(s);
  fbq('init', id);
}

/** Nạp PostHog sau khi trang đã hiện (không làm chậm trang chủ). Che mọi ô nhập và phần có data-private. */
async function loadPostHog(key: string) {
  const { default: posthog } = await import('posthog-js');
  posthog.init(key, {
    api_host: PH_HOST,
    person_profiles: 'identified_only',
    capture_pageview: false, // tự gửi khi đổi trang (App Router)
    capture_pageleave: true,
    autocapture: true,
    session_recording: { maskAllInputs: true, maskTextSelector: '[data-private]' },
  });
  (window as unknown as { posthog?: typeof posthog }).posthog = posthog;
}

/**
 * Đặt ở bố cục gốc. Trang quản lý (/quan-ly) không ghi gì. Việc:
 * 1) ghi nguồn khách vào cookie (lần đầu + lần gần nhất có nguồn), 2) nạp Pixel/PostHog nếu đã cấu hình, 3) gửi PageView khi đổi trang.
 */
export function Analytics() {
  const path = usePathname();
  const search = useSearchParams();
  const staff = path.startsWith('/quan-ly');

  useEffect(() => {
    if (staff) return;
    const t = touchFrom(new URL(window.location.href), document.referrer, navigator.userAgent);
    if (t) {
      // Link có UTM / mã quảng cáo: luôn ghi đè. Chỉ có trang dẫn tới / ứng dụng: chỉ ghi khi chưa có nguồn,
      // để lần quay lại sau đăng nhập (Google, Telegram) không xoá mất nguồn quảng cáo.
      const strong = !!(t.s || t.c);
      if (strong || !hasCookie(COOKIE_LAST)) setCookie(COOKIE_LAST, JSON.stringify(t));
      if (!hasCookie(COOKIE_FIRST)) setCookie(COOKIE_FIRST, JSON.stringify(t));
    }
    if (PIXEL) loadPixel(PIXEL);
    if (PH_KEY) {
      const go = () => { void loadPostHog(PH_KEY).then(() => (window as unknown as { posthog?: { capture: (e: string) => void } }).posthog?.capture('$pageview')); };
      if ('requestIdleCallback' in window) (window as unknown as { requestIdleCallback: (f: () => void, o?: object) => void }).requestIdleCallback(go, { timeout: 3000 });
      else setTimeout(go, 1500);
    }
  }, [staff]); // chỉ lần đầu vào trang

  useEffect(() => { if (!staff) pageview(); }, [path, search, staff]);
  return null;
}

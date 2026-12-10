'use client';

import { useEffect } from 'react';
import { track } from '@/lib/track';

/**
 * Gửi một sự kiện khi trang hiện ra. `once` = khoá chống gửi lặp (ví dụ mã lịch hẹn): tải lại trang không gửi lần nữa.
 * Đợi tối đa vài giây cho PostHog nạp xong (PostHog nạp sau khi trang đã hiện).
 */
export function TrackEvent({ name, props = {}, meta, once }: { name: string; props?: Record<string, unknown>; meta?: { name: string; custom?: boolean }; once?: string }) {
  useEffect(() => {
    const key = once ? `n28_ev_${name}_${once}` : null;
    if (key && localStorage.getItem(key)) return;
    let tries = 0;
    const send = () => {
      const ready = !process.env.NEXT_PUBLIC_POSTHOG_KEY || (window as unknown as { posthog?: unknown }).posthog;
      if (!ready && tries++ < 20) { timer = window.setTimeout(send, 300); return; }
      track(name, props, meta ? { ...meta, eventId: once ? `${name}-${once}` : undefined } : undefined);
      if (key) localStorage.setItem(key, '1');
    };
    let timer = window.setTimeout(send, 0);
    return () => window.clearTimeout(timer);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

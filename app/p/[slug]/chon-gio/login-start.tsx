'use client';

import { useEffect } from 'react';
import { track } from '@/lib/track';

/** Khách chưa đăng nhập bấm một giờ (form có data-hold): ghi `login_started` trước khi chuyển sang đăng nhập. */
export function LoginStartTracker({ room }: { room: string }) {
  useEffect(() => {
    const onSubmit = (e: Event) => {
      const f = e.target as HTMLElement | null;
      if (f?.closest?.('form[data-hold]')) track('login_started', { room, from: 'slot_picker' });
    };
    document.addEventListener('submit', onSubmit, true);
    return () => document.removeEventListener('submit', onSubmit, true);
  }, [room]);
  return null;
}

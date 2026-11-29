'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/** Tự tải lại dữ liệu định kỳ và khi quay lại tab — để lịch mới, tin nhắn mới hiện ngay như ứng dụng. */
export function AutoRefresh({ every = 60 }: { every?: number }) {
  const router = useRouter();
  useEffect(() => {
    const tick = () => { if (document.visibilityState === 'visible') router.refresh(); };
    const t = setInterval(tick, every * 1000);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', tick); };
  }, [router, every]);
  return null;
}

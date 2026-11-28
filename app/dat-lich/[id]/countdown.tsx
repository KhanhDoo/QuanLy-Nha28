'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

/** Đồng hồ đếm ngược thời gian giữ chỗ 15 phút (BR-09). Hết giờ thì chuyển sang màn "Hết thời gian giữ chỗ". */
export function Countdown({ until, expiredHref }: { until: string; expiredHref: string }) {
  const router = useRouter();
  const end = new Date(until).getTime();
  const [left, setLeft] = useState(() => Math.max(0, end - Date.now()));
  useEffect(() => {
    const t = setInterval(() => {
      const l = Math.max(0, end - Date.now());
      setLeft(l);
      if (l === 0) { clearInterval(t); router.replace(expiredHref); }
    }, 1000);
    return () => clearInterval(t);
  }, [end, expiredHref, router]);
  const m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000);
  return <p className="timer" role="timer" aria-live="off">Đang giữ giờ cho bạn · còn {m}:{s.toString().padStart(2, '0')}</p>;
}

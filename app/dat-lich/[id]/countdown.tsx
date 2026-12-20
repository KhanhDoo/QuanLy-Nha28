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
  const tone = left === 0 ? 'k-bad' : left < 180_000 ? 'k-warn' : '';
  // Máy chủ và trình duyệt lệch nhau một nhịp giây nên bỏ cảnh báo so khớp ở dòng này.
  return <span className={`k-pill k-num ${tone}`} role="timer" aria-live="off" suppressHydrationWarning>{left ? `Giữ giờ cho bạn ${m}:${s.toString().padStart(2, '0')}` : 'Hết 15 phút giữ chỗ'}</span>;
}

'use client';

import { useState } from 'react';
import { Icon } from './icons';

/** Chia sẻ đường dẫn phòng (gửi người thân xem cùng). Điện thoại mở bảng chia sẻ; máy tính chép đường dẫn. */
export function ShareButton({ title, className = 'round icon-btn', label = 'Chia sẻ phòng' }: { title: string; className?: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className={className} aria-label={done ? 'Đã chép đường dẫn' : label} title={done ? 'Đã chép đường dẫn' : 'Chia sẻ'}
      onClick={async () => {
        const url = window.location.href.split('?')[0];
        try {
          if (navigator.share) await navigator.share({ title, url });
          else { await navigator.clipboard.writeText(url); setDone(true); setTimeout(() => setDone(false), 2000); }
        } catch { /* người dùng đóng bảng chia sẻ */ }
      }}>
      <Icon name={done ? 'check' : 'share'} size={18} />
    </button>
  );
}

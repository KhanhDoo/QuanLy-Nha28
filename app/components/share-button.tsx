'use client';

import { useState } from 'react';

/** Chia sẻ đường dẫn phòng (gửi người thân xem cùng). Điện thoại mở bảng chia sẻ; máy tính chép đường dẫn. */
export function ShareButton({ title, className = 'round' }: { title: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className={className} style={{ width: 'auto', padding: '0 14px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}
      onClick={async () => {
        const url = window.location.href.split('?')[0];
        try {
          if (navigator.share) await navigator.share({ title, url });
          else { await navigator.clipboard.writeText(url); setDone(true); setTimeout(() => setDone(false), 2000); }
        } catch { /* người dùng đóng bảng chia sẻ */ }
      }}>{done ? 'Đã chép' : 'Chia sẻ'}</button>
  );
}

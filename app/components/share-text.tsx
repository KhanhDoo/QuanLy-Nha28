'use client';

import { useState } from 'react';

/** Chia sẻ một đoạn chữ (vd. lịch xem cho người đi cùng). Không có bảng chia sẻ thì chép vào bộ nhớ tạm. */
export function ShareText({ text, className, children }: { text: string; className?: string; children: React.ReactNode }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className={className} onClick={async () => {
      try {
        if (navigator.share) await navigator.share({ text });
        else { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 2500); }
      } catch { /* người dùng đóng bảng chia sẻ */ }
    }}>{done ? 'Đã sao chép' : children}</button>
  );
}

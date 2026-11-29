'use client';

import { useState } from 'react';

export function CopyLink({ url }: { url: string }) {
  const [done, setDone] = useState(false);
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <input className="input" readOnly value={url} aria-label="Đường dẫn đặt lịch" style={{ flex: 1, height: 40, fontSize: 14 }} onFocus={(e) => e.currentTarget.select()} />
      <button type="button" className="btn btn-sm" onClick={async () => {
        try { await navigator.clipboard.writeText(url); setDone(true); setTimeout(() => setDone(false), 2000); } catch { /* trình duyệt chặn */ }
      }}>{done ? 'Đã chép' : 'Chép'}</button>
    </div>
  );
}

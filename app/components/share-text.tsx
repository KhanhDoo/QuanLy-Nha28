'use client';

import { useState } from 'react';

/** Gửi nội dung chữ (giờ hẹn, địa chỉ) cho người đi cùng. Điện thoại mở bảng chia sẻ; máy tính chép nội dung. */
export function ShareText({ text, children }: { text: string; children: React.ReactNode }) {
  const [msg, setMsg] = useState('');
  return (
    <>
      <button type="button" className="btn" onClick={async () => {
        try {
          if (navigator.share) { await navigator.share({ text }); return; }
          await navigator.clipboard.writeText(text);
          setMsg('Đã sao chép thông tin lịch xem');
        } catch (e) {
          if ((e as Error).name === 'AbortError') return; // người dùng đóng bảng chia sẻ
          setMsg('Không chia sẻ được trên trình duyệt này');
        }
        setTimeout(() => setMsg(''), 4000);
      }}>{children}</button>
      {msg && <span className="toast" role="status">{msg}</span>}
    </>
  );
}

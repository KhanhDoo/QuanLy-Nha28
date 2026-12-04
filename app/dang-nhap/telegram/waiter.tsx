'use client';

import { useEffect, useRef, useState } from 'react';
import { pollTelegramLogin, type TgPoll } from './actions';

/** Hỏi máy chủ mỗi 2 giây (và ngay khi quay lại tab) xem khách đã chia sẻ số trong Telegram chưa. */
export function Waiter({ next }: { next: string }) {
  const [state, setState] = useState<TgPoll['state']>('waiting');
  const busy = useRef(false);
  useEffect(() => {
    let stop = false;
    const tick = async () => {
      if (busy.current || stop) return;
      busy.current = true;
      try {
        const r = await pollTelegramLogin(next);
        if (stop) return;
        setState(r.state);
        if (r.state === 'done') { stop = true; window.location.replace(r.go); }
        if (r.state === 'expired') stop = true;
      } catch { /* mạng chập chờn: thử lại lượt sau */ } finally { busy.current = false; }
    };
    const t = setInterval(tick, 2000);
    const onShow = () => { if (document.visibilityState === 'visible') tick(); };
    document.addEventListener('visibilitychange', onShow);
    window.addEventListener('focus', onShow);
    return () => { stop = true; clearInterval(t); document.removeEventListener('visibilitychange', onShow); window.removeEventListener('focus', onShow); };
  }, [next]);

  if (state === 'done') return <p className="ok" role="status" style={{ margin: 0 }}>✓ Đã xác nhận, đang đăng nhập…</p>;
  if (state === 'expired') return (
    <p className="error" role="alert" style={{ margin: 0 }}>Yêu cầu đã hết hạn (10 phút). <a className="u" href={`/dang-nhap/telegram/bat-dau?next=${encodeURIComponent(next)}`}>Tạo yêu cầu mới</a></p>
  );
  if (state === 'error') return <p className="error" role="alert" style={{ margin: 0 }}>Chưa đăng nhập được, đang thử lại… Nếu vẫn lỗi, tải lại trang.</p>;
  return <p className="muted small" role="status" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}><span className="spin" aria-hidden />Đang chờ bạn chia sẻ số điện thoại trong Telegram…</p>;
}

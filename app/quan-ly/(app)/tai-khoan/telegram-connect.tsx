'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createTelegramLink, telegramLinked } from '../actions';

/** Mở Telegram ở TAB MỚI; trang này tự nhận biết khi đã bấm Start rồi chuyển sang "Đã kết nối". */
export function TelegramConnect() {
  const router = useRouter();
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!waiting) return;
    const started = Date.now();
    const t = setInterval(async () => {
      if (Date.now() - started > 15 * 60_000) { clearInterval(t); setWaiting(false); setError('Mã kết nối đã hết hạn sau 15 phút. Bấm “Kết nối Telegram” để lấy mã mới.'); return; }
      if (await telegramLinked().catch(() => false)) {
        clearInterval(t);
        router.replace(`/quan-ly/tai-khoan?ok=${encodeURIComponent('Đã kết nối Telegram ✓')}`);
        router.refresh();
      }
    }, 3000);
    return () => clearInterval(t);
  }, [waiting, router]);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <button type="button" className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }} disabled={waiting}
        onClick={async () => {
          setError(null);
          const tab = window.open('about:blank', '_blank'); // mở ngay trong lúc bấm để trình duyệt không chặn cửa sổ mới
          const r = await createTelegramLink();
          if (r.error || !r.url) { tab?.close(); setError(r.error ?? 'Không tạo được mã kết nối.'); return; }
          if (tab) tab.location.href = r.url; else window.location.href = r.url;
          setWaiting(true);
        }}>
        {waiting ? <><span className="spin" aria-hidden />Đang chờ bạn bấm Start trong Telegram…</> : 'Kết nối Telegram'}
      </button>
      {waiting
        ? <span className="small muted">Telegram đã mở ở tab mới → bấm <b>Start</b>. Trang này sẽ tự chuyển sang “Đã kết nối”.</span>
        : <span className="small muted">Mở Telegram ở tab mới → bấm <b>Start</b> trong vòng 15 phút.</span>}
      {error && <span className="error" role="alert">{error}</span>}
    </div>
  );
}

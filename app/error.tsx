'use client';

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="page" style={{ justifyContent: 'center' }}>
      <h1 className="h1">Có lỗi xảy ra</h1>
      <p className="muted" style={{ margin: 0 }}>Hệ thống đang bận hoặc mất kết nối. Vui lòng thử lại sau ít phút.</p>
      <button className="btn btn-primary" onClick={() => reset()}>Thử lại</button>
    </main>
  );
}

import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="page" style={{ justifyContent: 'center' }}>
      <h1 className="h1">Không tìm thấy trang</h1>
      <p className="muted" style={{ margin: 0 }}>Đường dẫn có thể đã sai, đã bị tắt, hoặc bạn không có quyền xem.</p>
      <Link className="btn" href="/">Về trang chủ</Link>
    </main>
  );
}

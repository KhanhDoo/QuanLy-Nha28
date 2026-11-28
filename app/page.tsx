import Link from 'next/link';

export default function Home() {
  return (
    <main className="page">
      <h1 className="h1">Nhà 28</h1>
      <p className="muted">
        Khách xem phòng qua đường dẫn quản lý gửi (dạng <code>/p/ma-phong</code>). Trang này chỉ dành cho việc chạy thử.
      </p>
      <Link className="btn btn-primary" href="/quan-ly">Vào trang quản lý</Link>
    </main>
  );
}

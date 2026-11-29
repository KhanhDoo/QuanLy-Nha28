import Link from 'next/link';

export default function Home() {
  return (
    <main className="page" style={{ justifyContent: 'center' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <h1 className="h1" style={{ fontSize: 32 }}>Nhà 28</h1>
        <p className="muted" style={{ margin: 0 }}>Đặt lịch xem phòng trọ</p>
      </div>
      <p className="note" style={{ margin: 0 }}>
        Bạn là khách? Mở đường dẫn phòng mà quản lý gửi qua Zalo / Facebook (dạng <b>…/p/ma-phong</b>) để xem phòng và chọn giờ.
      </p>
      <Link className="btn btn-primary" href="/lich-hen">Lịch hẹn của tôi</Link>
      <Link className="btn" href="/quan-ly">Dành cho chủ nhà & quản lý</Link>
    </main>
  );
}

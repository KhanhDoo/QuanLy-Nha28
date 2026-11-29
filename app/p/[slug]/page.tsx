import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getActiveBookingForRoom, getRoomBySlug, roomBookable } from '@/lib/booking/queries';
import { optionalCustomer } from '@/lib/auth/customer';
import { fmtDay, fmtTime } from '@/lib/booking/time';
import { formatVnd } from '@/lib/booking/time';
import { Icon } from '@/app/components/icons';

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const r = await getRoomBySlug(params.slug);
  return { title: r ? r.name : 'Không tìm thấy phòng' };
}

export default async function RoomPage({ params }: { params: { slug: string } }) {
  const room = await getRoomBySlug(params.slug);
  if (!room) notFound();
  const customer = await optionalCustomer();
  const mine = customer ? await getActiveBookingForRoom(customer.id, room.id) : null;
  if (!roomBookable(room) && !mine) {
    return (
      <main className="page" style={{ justifyContent: 'center' }}>
        <h1 className="h1">Đường dẫn đã tắt</h1>
        <p className="muted" style={{ margin: 0 }}>Phòng {room.name} đã cho thuê hoặc tạm ngừng nhận lịch xem. Nhắn quản lý nếu bạn muốn xem phòng khác.</p>
      </main>
    );
  }
  const facts = [room.area_m2 ? `${room.area_m2} m²` : null, room.address].filter(Boolean).join(' · ');
  const costs: [string, string][] = [
    ['Điện', room.electricity_vnd_kwh != null ? `${formatVnd(room.electricity_vnd_kwh)} / kWh` : '—'],
    ['Nước', room.water_vnd_person != null ? `${formatVnd(room.water_vnd_person)} / người` : '—'],
    ['Phí dịch vụ', room.service_fee_vnd != null ? `${formatVnd(room.service_fee_vnd)} / tháng` : '—'],
    ['Internet', room.internet_vnd != null ? `${formatVnd(room.internet_vnd)} / tháng` : '—'],
    ['Gửi xe máy', room.parking_vnd != null ? `${formatVnd(room.parking_vnd)} / xe` : '—'],
  ];
  return (
    <div className="shell">
      {customer && (
        <div className="topbar" style={{ position: 'absolute', left: 0, right: 0, background: 'transparent', justifyContent: 'flex-end' }}>
          <Link className="round" href="/lich-hen" style={{ width: 'auto', padding: '0 14px', fontSize: 14, fontWeight: 600 }}>Lịch hẹn của tôi</Link>
        </div>
      )}
      <div className="hero ph">
        {room.photos[0] ? <img src={room.photos[0]} alt={`Ảnh ${room.name}`} /> : 'Ảnh phòng'}
      </div>
      <main className="sheet shell-body" style={{ paddingTop: 24 }}>
        {mine && (
          <Link href={mine.status === 'holding' ? `/dat-lich/${mine.id}` : `/lich-hen/${mine.id}`} className="card" style={{ display: 'flex', gap: 12, alignItems: 'center', textDecoration: 'none', color: 'var(--ink)', borderColor: 'var(--success)' }}>
            <Icon name={mine.status === 'holding' ? 'clock' : 'check'} size={24} />
            <div style={{ flex: 1 }}>
              <b>{mine.status === 'holding' ? 'Bạn đang giữ một giờ xem' : mine.needs_owner_approval ? 'Bạn đã đặt lịch (chờ chủ nhà xác nhận)' : 'Bạn đã có lịch xem phòng này'}</b>
              <div className="small muted">{fmtTime(mine.starts_at)} · {fmtDay(mine.starts_at)}{mine.status === 'holding' ? ' · bấm để hoàn tất đặt lịch' : ' · bấm để xem, đổi hoặc huỷ'}</div>
            </div>
          </Link>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <h1 className="h1">{room.name}</h1>
          {facts && <p className="muted" style={{ margin: 0 }}>{facts}</p>}
          {room.status === 'dang_giu' && room.held_until && (
            <p className="pill" style={{ color: 'var(--warning)', alignSelf: 'flex-start', margin: 0 }}>Phòng đang được giữ tới {new Date(room.held_until).toLocaleDateString('vi-VN')}</p>
          )}
        </div>
        <hr className="hr" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="feat"><Icon name="bolt" size={24} /><div><b>Đặt lịch xem ngay</b><span className="muted">Chọn giờ trống là chốt luôn, không cần chờ duyệt.</span></div></div>
          <div className="feat"><Icon name="clock" size={24} /><div><b>Mỗi buổi xem 60 phút</b><span className="muted">Quản lý gọi nhắc bạn trước 1 giờ.</span></div></div>
          <div className="feat"><Icon name="users" size={24} /><div><b>Đi một mình hoặc cùng 1 người</b><span className="muted">Không cần khai báo trước.</span></div></div>
        </div>
        {room.description && <><hr className="hr" /><p style={{ margin: 0, whiteSpace: 'pre-line' }}>{room.description}</p></>}
        {room.amenities.length > 0 && (
          <>
            <hr className="hr" />
            <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h2 className="h2">Tiện ích trong phòng</h2>
              <div className="amen">{room.amenities.map((a) => <span key={a}>• {a}</span>)}</div>
            </section>
          </>
        )}
        <hr className="hr" />
        <section>
          <h2 className="h2" style={{ marginBottom: 6 }}>Chi phí hằng tháng</h2>
          {costs.map(([k, v]) => <div className="cost" key={k}><span>{k}</span><span>{v}</span></div>)}
        </section>
        {room.photos.length > 1 && (
          <>
            <hr className="hr" />
            <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h2 className="h2">Ảnh phòng</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                {room.photos.slice(1).map((u) => <img key={u} src={u} alt="" loading="lazy" style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', borderRadius: 12 }} />)}
              </div>
            </section>
          </>
        )}
        <hr className="hr" />
        <Link className="btn" href={`/p/${room.slug}/nhan-tin`}>Nhắn quản lý</Link>
      </main>
      <div className="bar">
        <div style={{ flex: 1, minWidth: 0 }}>
          <b style={{ fontSize: 17 }}>{formatVnd(room.price_vnd)}</b> <span className="muted">/ tháng</span>
          {room.deposit_months != null && <div className="small muted">Cọc {room.deposit_months} tháng</div>}
        </div>
        {mine
          ? <Link className="btn btn-primary" href={mine.status === 'holding' ? `/dat-lich/${mine.id}` : `/lich-hen/${mine.id}`}>{mine.status === 'holding' ? 'Hoàn tất đặt lịch' : 'Xem lịch của bạn'}</Link>
          : <Link className="btn btn-primary" href={`/p/${room.slug}/chon-gio`}>Chọn giờ xem</Link>}
      </div>
    </div>
  );
}

import type { Metadata } from 'next';
import { TrackEvent } from '@/app/components/track-event';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getActiveBookingForRoom, getRoomBySlug, isFavorite, roomBookable } from '@/lib/booking/queries';
import { HeartButton } from '@/app/components/heart-button';
import { optionalCustomer } from '@/lib/auth/customer';
import { fmtDay, fmtTime, fmtIsoDate } from '@/lib/booking/time';
import { formatVnd } from '@/lib/booking/time';
import { Icon } from '@/app/components/icons';
import { ShareButton } from '@/app/components/share-button';
import { placeEmbed, placeUrl } from '@/lib/booking/links';

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const r = await getRoomBySlug(params.slug);
  if (!r) return { title: 'Không tìm thấy phòng' };
  // Ảnh + mô tả khi gửi đường dẫn qua Messenger, Zalo, Facebook, Telegram (Open Graph).
  const price = r.price_vnd ? `${formatVnd(r.price_vnd)}/tháng` : null;
  const title = [r.name, price, r.area_m2 ? `${r.area_m2} m²` : null].filter(Boolean).join(' · ');
  const summary = (r.description ?? '').replace(/\s+/g, ' ').trim();
  const description = [r.address, summary.length > 150 ? `${summary.slice(0, 150).replace(/\s\S*$/, '')}…` : summary, 'Bấm để xem ảnh và đặt lịch xem phòng.']
    .filter(Boolean).join(' · ');
  // Ảnh 1200×630 do trang tự tạo từ ảnh bìa (Messenger cần kích thước cố định); đổi ảnh bìa → ?v= đổi theo.
  const cover = r.photos[0];
  const image = cover ? `/p/${r.slug}/anh-chia-se?v=${encodeURIComponent(cover.split('/').pop()!.replace(/\.\w+$/, ''))}` : null;
  const url = `/p/${r.slug}`;
  return {
    title: r.name,
    description,
    alternates: { canonical: url },
    openGraph: { type: 'website', siteName: 'Nhà 28', locale: 'vi_VN', url, title, description, ...(image ? { images: [{ url: image, width: 1200, height: 630, type: 'image/png', alt: r.name }] } : {}) },
    twitter: { card: image ? 'summary_large_image' : 'summary', title, description, ...(image ? { images: [image] } : {}) },
  };
}

export default async function RoomPage({ params }: { params: { slug: string } }) {
  const room = await getRoomBySlug(params.slug);
  if (!room) notFound();
  const customer = await optionalCustomer();
  const [mine, saved] = customer ? await Promise.all([getActiveBookingForRoom(customer.id, room.id), isFavorite(customer.id, room.id)]) : [null, false];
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
    // Internet và gửi xe chỉ hiện khi chủ nhà có nhập (để trống = không hiện mục này).
    ...(room.internet_vnd != null ? [['Internet', `${formatVnd(room.internet_vnd)} / tháng`] as [string, string]] : []),
    ...(room.parking_vnd != null ? [['Gửi xe máy', `${formatVnd(room.parking_vnd)} / xe`] as [string, string]] : []),
  ];
  return (
    <div className="shell">
      <TrackEvent name="room_viewed" props={{ room: room.slug, price: room.price_vnd }} meta={{ name: 'ViewContent' }} />
      <div style={{ position: 'relative' }}>
        <div className="topbar" style={{ position: 'absolute', left: 0, right: 0, background: 'transparent', justifyContent: 'flex-end', gap: 8, zIndex: 2 }}>
          <ShareButton title={room.name} />
          <HeartButton slug={room.slug} initial={saved} />
        </div>
        {room.photos.length ? (
          <div className="gallery" aria-label="Ảnh phòng — vuốt để xem thêm">
            {room.photos.map((u, i) => (
              <figure key={u}>
                <img src={u} alt={`Ảnh ${room.name} ${i + 1}`} loading={i ? 'lazy' : 'eager'} fetchPriority={i ? 'auto' : 'high'} />
                {room.photos.length > 1 && <span className="count">{i + 1} / {room.photos.length}</span>}
              </figure>
            ))}
          </div>
        ) : <div className="hero ph">Ảnh phòng</div>}
      </div>
      <main className="sheet shell-body" style={{ paddingTop: 24 }}>
        {mine && (
          <Link href={mine.status === 'holding' ? `/dat-lich/${mine.id}` : `/lich-hen/${mine.id}`} className="card" style={{ display: 'flex', gap: 12, alignItems: 'center', textDecoration: 'none', color: 'var(--ink)', borderColor: 'var(--success)' }}>
            <Icon name={mine.status === 'holding' ? 'clock' : 'check'} size={24} />
            <div style={{ flex: 1 }}>
              <b>{mine.status === 'holding' ? 'Bạn đang giữ một giờ xem' : mine.status === 'room_held' ? 'Lịch của bạn đang tạm hoãn (phòng đang được giữ)' : mine.needs_owner_approval ? 'Bạn đã đặt lịch (chờ chủ nhà xác nhận)' : 'Bạn đã có lịch xem phòng này'}</b>
              <div className="small muted">{fmtTime(mine.starts_at)} · {fmtDay(mine.starts_at)}{mine.status === 'holding' ? ' · bấm để hoàn tất đặt lịch' : ' · bấm để xem, đổi hoặc huỷ'}</div>
            </div>
          </Link>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <h1 className="h1">{room.name}</h1>
          {facts && <p className="muted" style={{ margin: 0 }}>{facts}</p>}
          {room.status === 'dang_giu' && room.held_until && (
            <p className="pill" style={{ color: 'var(--warning)', alignSelf: 'flex-start', margin: 0 }}>Phòng đang được giữ tới {fmtIsoDate(room.held_until)}</p>
          )}
        </div>
        <hr className="hr" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="feat"><Icon name="bolt" size={24} /><div><b>Đặt lịch xem ngay</b><span className="muted">Chọn giờ trống là chốt luôn, không cần chờ duyệt.</span></div></div>
          <div className="feat"><Icon name="clock" size={24} /><div><b>Mỗi buổi xem 60 phút</b><span className="muted">Quản lý gọi nhắc bạn trước 1 giờ.</span></div></div>
        </div>
        {room.description && <><hr className="hr" /><p style={{ margin: 0, whiteSpace: 'pre-line' }}>{room.description}</p></>}
        {placeEmbed(room) && (
          <><hr className="hr" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <b>Vị trí</b>
              <iframe title={`Bản đồ ${room.name}`} src={placeEmbed(room)!} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
                style={{ width: '100%', height: 240, border: 0, borderRadius: 12, background: 'var(--surface-sunken)' }} />
              {placeUrl(room) && <a className="btn btn-sm" href={placeUrl(room)!} target="_blank" rel="noreferrer">Chỉ đường bằng Google Maps</a>}
            </div>
          </>
        )}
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
      </main>
      <div className="bar">
        <div style={{ flex: 1, minWidth: 0 }}>
          <span style={{ whiteSpace: 'nowrap' }}><b style={{ fontSize: 17 }}>{formatVnd(room.price_vnd)}</b> <span className="muted">/ tháng</span></span>
          {room.deposit_months != null && <div className="small muted">Cọc {room.deposit_months} tháng</div>}
        </div>
        {mine
          ? <Link className="btn btn-primary" href={mine.status === 'holding' ? `/dat-lich/${mine.id}` : `/lich-hen/${mine.id}`}>{mine.status === 'holding' ? 'Hoàn tất đặt lịch' : 'Xem lịch của bạn'}</Link>
          : <Link className="btn btn-primary" href={`/p/${room.slug}/chon-gio`}>Chọn giờ xem</Link>}
      </div>
    </div>
  );
}

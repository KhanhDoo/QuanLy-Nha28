import type { Metadata } from 'next';
import { TrackEvent } from '@/app/components/track-event';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { requireCustomer } from '@/lib/auth/customer';
import { getBookingForCustomer } from '@/lib/booking/queries';
import { fmtDay, fmtDateTime, fmtTime } from '@/lib/booking/time';
import { approvalDeadline, APPROVAL_HOURS } from '@/lib/booking/approval';
import { Icon } from '@/app/components/icons';
import { BkTop } from '@/app/components/room-mini';
import { ScrollTop } from '@/app/components/scroll-top';
import { ShareText } from '@/app/components/share-text';
import { placeUrl, type MapPlace } from '@/lib/booking/links';
import { getBuilding } from '@/lib/building';
import { zaloLink } from '@/lib/building-shared';

export const metadata: Metadata = { title: 'Đã đặt lịch' };

const telOf = (zalo: string | null) => { const m = /(0\d{9})/.exec((zalo ?? '').replace(/\D/g, '').replace(/^84/, '0')); return m ? m[1] : null; };

export default async function Done({ params }: { params: { id: string } }) {
  const c = await requireCustomer(`/dat-lich/${params.id}/thanh-cong`);
  const b = await getBookingForCustomer(params.id, c.id);
  if (!b) notFound();
  if (b.status !== 'confirmed') redirect(`/lich-hen/${b.id}`);
  const { building } = await getBuilding();
  const pending = b.needs_owner_approval;
  const channel = [c.telegram_chat_id && 'Telegram', c.email && 'email'].filter(Boolean).join(' và ');
  const deadline = pending && b.created_at ? approvalDeadline(new Date(b.created_at), b.starts_at) : null;
  const when = `${fmtTime(b.starts_at)}, ${fmtDay(b.starts_at)}`;
  const map = placeUrl(b.room as MapPlace);
  const zalo = zaloLink(building.zalo_url ?? '');
  const tel = telOf(building.zalo_url);
  const shareText = `Lịch xem ${b.room.name}, ${building.name}: ${when}.${b.room.address ? ` Địa chỉ: ${b.room.address}.` : ''}${map ? ` Bản đồ: ${map}` : ''}`;
  return (
    <div className="bk">
      <ScrollTop />
      <TrackEvent name="booking_confirmed" props={{ room: b.room.slug, needs_approval: pending }} meta={{ name: 'Schedule' }} once={b.id} />
      <BkTop />
      <main className="bk-main plain bk-wrap">
        <div className="bk-narrow">
          <div style={{ margin: '16px 0 8px', color: pending ? 'var(--warning)' : 'var(--success)' }}><Icon name={pending ? 'clock' : 'okcircle'} size={40} /></div>
          <h1 className="bk-h1">{pending ? `Đã gửi yêu cầu xem ${b.room.name}` : `Đã đặt lịch xem ${b.room.name}`}</h1>
          <p className="bk-big num">{when}</p>
          {b.room.address && <p className="muted" style={{ margin: '-12px 0 24px' }}>{b.room.address}</p>}
          {pending ? (
            <div className="bk-note" style={{ marginBottom: 24 }}>
              <p style={{ margin: 0 }}>Lịch này cần <b>chủ nhà xác nhận</b>, phản hồi trong vòng {APPROVAL_HOURS} giờ (08:00–21:00): <b style={{ color: 'var(--warning)' }}>trước {fmtDateTime(deadline!)}</b>.</p>
              <p className="small muted" style={{ margin: '6px 0 0' }}>Bạn sẽ nhận thông báo khi được xác nhận. Nếu tới giờ đó chưa được xác nhận, yêu cầu tự huỷ để bạn chọn giờ khác.</p>
            </div>
          ) : channel ? <p className="small muted" style={{ margin: '-12px 0 24px' }}>Xác nhận đã gửi qua {channel}.</p> : null}

          <div className="bk-four">
            <a className="bk-btn bk-btn-2" href={`/lich-hen/${b.id}/lich.ics`}>Thêm vào lịch</a>
            {map && <a className="bk-btn bk-btn-2" href={map} target="_blank" rel="noreferrer">Chỉ đường</a>}
            {zalo && <a className="bk-btn bk-btn-2" href={zalo} target="_blank" rel="noreferrer">Nhắn quản lý</a>}
            <ShareText className="bk-btn bk-btn-2" text={shareText}>Chia sẻ cho người đi cùng</ShareText>
          </div>

          <section className="bk-sec" style={{ marginTop: 32 }}>
            <h2 className="bk-h2" style={{ marginBottom: 16 }}>Điều gì xảy ra tiếp theo</h2>
            <ol className="bk-steps">
              {c.phone && <li><p>Quản lý gọi số <span className="num">{c.phone}</span> để xác nhận lịch.</p></li>}
              <li><p>Trước giờ xem 1 tiếng, quản lý gọi nhắc bạn.</p></li>
              {tel && <li><p>Đến nơi, bạn gọi <a href={`tel:${tel}`}>{tel.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3')}</a>.</p></li>}
              <li><p>Ưng phòng thì cọc 1 tháng. Hợp đồng thường 1 năm.</p></li>
              <li><p>Mang theo CCCD khi ký hợp đồng.</p></li>
            </ol>
            <div className="bk-note" style={{ marginTop: 24 }}><h3 className="bk-h3">Đừng chuyển tiền cọc trước khi xem phòng và ký hợp đồng.</h3></div>
          </section>
          <p className="small muted" style={{ margin: '0 0 8px' }}>Cần đổi hoặc huỷ: miễn phí trước giờ xem 2 tiếng, tối đa 2 lần đổi.</p>
          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            <Link className="bk-link" href={`/lich-hen/${b.id}`}>Xem, đổi hoặc huỷ lịch</Link>
            <Link className="bk-link" href={`/p/${b.room.slug}`}>Về trang phòng</Link>
          </div>
        </div>
      </main>
    </div>
  );
}

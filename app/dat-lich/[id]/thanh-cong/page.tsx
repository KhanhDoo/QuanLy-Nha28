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
  const map = placeUrl(b.room as MapPlace);
  const zalo = zaloLink(building.zalo_url ?? '');
  const tel = telOf(building.zalo_url);
  return (
    <div className="bk">
      <ScrollTop />
      <TrackEvent name="booking_confirmed" props={{ room: b.room.slug, needs_approval: pending }} meta={{ name: 'Schedule' }} once={b.id} />
      <BkTop />
      <main className="bk-main plain bk-wrap">
        <div className="bk-narrow">
          <div style={{ margin: '16px 0 8px', color: pending ? 'var(--warning)' : 'var(--success)' }}><Icon name={pending ? 'clock' : 'okcircle'} size={40} /></div>
          <h1 className="bk-h1">{pending ? `Đã gửi yêu cầu xem ${b.room.name}` : `Đã đặt lịch xem ${b.room.name}`}</h1>
          <p className="bk-big bk-done-at num"><span>{fmtTime(b.starts_at)},</span> <span>{fmtDay(b.starts_at)}</span></p>
          {b.room.address && <p className="muted" style={{ margin: '-12px 0 24px' }}>{b.room.address}</p>}
          {pending ? (
            <div className="bk-note bk-wait" role="status">
              <p className="bk-wait-h"><Icon name="clock" size={20} />Đang chờ chủ nhà xác nhận</p>
              <p style={{ margin: '4px 0 0' }}>Chủ nhà trả lời trước <b className="num">{fmtDateTime(deadline!)}</b> (trong {APPROVAL_HOURS} giờ, 08:00–21:00).</p>
              <p className="small muted" style={{ margin: '8px 0 0' }}>Quá giờ đó chưa xác nhận, yêu cầu tự huỷ để bạn chọn giờ khác.</p>
            </div>
          ) : channel ? <p className="small muted" style={{ margin: '-12px 0 24px' }}>Đã gửi xác nhận qua {channel}.</p> : null}

          {/* Chưa chốt thì chưa cần chỉ đường; chỉ để kênh hỏi quản lý. */}
          {(zalo || (!pending && map)) && (
            <div className="bk-acts">
              {!pending && map && <a className="bk-btn bk-btn-2" href={map} target="_blank" rel="noreferrer"><Icon name="pin" size={20} />Chỉ đường</a>}
              {zalo && <a className="bk-btn bk-btn-2" href={zalo} target="_blank" rel="noreferrer"><Icon name="chat" size={20} />Nhắn quản lý</a>}
            </div>
          )}

          <section className="bk-sec" style={{ marginTop: 32 }}>
            <h2 className="bk-h2" style={{ marginBottom: 16 }}>Điều gì xảy ra tiếp theo</h2>
            <ol className="bk-steps">
              {pending && <li><p>Chủ nhà xác nhận lịch. {channel ? `Bạn nhận kết quả qua ${channel}.` : 'Kết quả hiện trong mục Lịch hẹn.'}</p></li>}
              <li><p>Trước giờ xem 1 tiếng, quản lý gọi nhắc bạn{c.phone ? <> qua số <span className="num">{c.phone}</span></> : null}.</p></li>
              {tel && <li><p>Đến nơi, bạn gọi <a href={`tel:${tel}`}>{tel.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3')}</a>.</p></li>}
              <li><p>Ưng phòng thì cọc 1 tháng và ký hợp đồng (thường 1 năm). Nhớ mang CCCD.</p></li>
            </ol>
            <p className="bk-note bk-warn"><Icon name="shield" size={20} />Không chuyển tiền cọc trước khi xem phòng và ký hợp đồng.</p>
          </section>
          <p className="small muted" style={{ margin: '0 0 8px' }}>Đổi hoặc huỷ miễn phí trước giờ xem 2 tiếng, tối đa 2 lần đổi.</p>
          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            <Link className="bk-link" href={`/lich-hen/${b.id}`}>Xem, đổi hoặc huỷ lịch</Link>
            <Link className="bk-link" href={`/p/${b.room.slug}`}>Về trang phòng</Link>
          </div>
        </div>
      </main>
    </div>
  );
}

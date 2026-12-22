import type { Metadata } from 'next';
import { shareTags } from '@/lib/share';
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
import { directionsUrl, type MapPlace } from '@/lib/booking/links';
import { getBuilding } from '@/lib/building';
import { zaloLink } from '@/lib/building-shared';

export const metadata: Metadata = { title: 'Đã đặt lịch', ...shareTags({ title: 'Lịch hẹn xem phòng của bạn · Nhà 28', description: 'Mở để xem giờ hẹn, chỉ đường, đổi hoặc huỷ lịch. Chỉ người đặt đăng nhập mới xem được.' }) };

export default async function Done({ params }: { params: { id: string } }) {
  const c = await requireCustomer(`/dat-lich/${params.id}/thanh-cong`);
  const b = await getBookingForCustomer(params.id, c.id);
  if (!b) notFound();
  if (b.status !== 'confirmed') redirect(`/lich-hen/${b.id}`);
  const { building } = await getBuilding();
  const pending = b.needs_owner_approval;
  const channel = [c.telegram_chat_id && 'Telegram', c.email && 'email'].filter(Boolean).join(' và ');
  const deadline = pending && b.created_at ? approvalDeadline(new Date(b.created_at), b.starts_at) : null;
  const map = directionsUrl(b.room as MapPlace);
  const zalo = zaloLink(building.zalo_url ?? '');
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
              <p style={{ margin: '4px 0 0' }}>Chủ nhà trả lời trước <b className="num">{fmtDateTime(deadline!)}</b> (trong {APPROVAL_HOURS} giờ, 08:00–21:00). {channel ? `Kết quả gửi qua ${channel}.` : 'Kết quả hiện trong mục Lịch hẹn.'}</p>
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

          <p className="bk-note bk-warn"><Icon name="shield" size={20} />Không chuyển tiền cọc trước khi xem phòng và ký hợp đồng.</p>

          <nav className="bk-rows" aria-label="Tiếp theo">
            <Link href={`/lich-hen/${b.id}`}>
              <span><b>Xem, đổi hoặc huỷ lịch</b><small>Miễn phí trước giờ xem 2 tiếng</small></span>
              <Icon name="chev" size={20} />
            </Link>
            <Link href={`/p/${b.room.slug}`}>
              <span><b>Về trang {b.room.name}</b><small>Xem lại ảnh, giá và tiện ích</small></span>
              <Icon name="chev" size={20} />
            </Link>
          </nav>
        </div>
      </main>
    </div>
  );
}

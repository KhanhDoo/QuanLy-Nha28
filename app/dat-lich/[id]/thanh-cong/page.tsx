import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { TrackEvent } from '@/app/components/track-event';
import { ScrollTop } from '@/app/components/scroll-top';
import { Icon } from '@/app/components/icons';
import { MessageLink, TopBar } from '@/app/components/khach-ui';
import { ShareText } from '@/app/components/share-text';
import { requireCustomer } from '@/lib/auth/customer';
import { getBuilding } from '@/lib/building';
import { approvalDeadline, APPROVAL_HOURS } from '@/lib/booking/approval';
import { placeUrl } from '@/lib/booking/links';
import { getBookingForCustomer } from '@/lib/booking/queries';
import { fmtDateTime, fmtDay, fmtTime } from '@/lib/booking/time';
import { zaloPhone } from '@/lib/viewing';

export const metadata: Metadata = { title: 'Đã đặt lịch' };

export default async function Done({ params }: { params: { id: string } }) {
  const c = await requireCustomer(`/dat-lich/${params.id}/thanh-cong`);
  const b = await getBookingForCustomer(params.id, c.id);
  if (!b) notFound();
  if (b.status !== 'confirmed') redirect(`/lich-hen/${b.id}`);
  const pending = b.needs_owner_approval;
  const channel = [c.telegram_chat_id && 'Telegram', c.email && 'email'].filter(Boolean).join(' và ');
  const deadline = pending && b.created_at ? approvalDeadline(new Date(b.created_at), b.starts_at) : null;
  const zalo = (await getBuilding().catch(() => null))?.building.zalo_url ?? null;
  const call = zaloPhone(zalo);
  const when = `${fmtTime(b.starts_at)}, ${fmtDay(b.starts_at)}`;
  const map = placeUrl(b.room);
  return (
    <div className="k k-plain">
      <TrackEvent name="booking_confirmed" props={{ room: b.room.slug, needs_approval: pending }} meta={{ name: 'Schedule' }} once={b.id} />
      <ScrollTop />
      <TopBar />
      <main className="k-wrap"><div className="k-narrow">
        <div className={pending ? 'k-warn' : 'k-ok'} style={{ margin: '16px 0 8px' }}><Icon name={pending ? 'clock' : 'done'} size={40} /></div>
        <h1>{pending ? `Đã gửi yêu cầu xem ${b.room.name}` : `Đã đặt lịch xem ${b.room.name}`}</h1>
        <p className="k-big k-num">{when.replace('Thứ ', 'Thứ\u00a0')}</p>
        {b.room.address && <p className="muted">{b.room.address}</p>}
        {pending && (
          <div className="k-note" style={{ marginTop: 24 }}>
            <h3 className="k-warn">Chờ chủ nhà xác nhận trước {fmtDateTime(deadline!)}</h3>
            <p className="small">Chủ nhà phản hồi trong vòng {APPROVAL_HOURS} giờ (08:00–21:00). Nếu tới giờ đó chưa được xác nhận, yêu cầu tự huỷ để bạn chọn giờ khác.</p>
          </div>
        )}
        <div className="k-acts">
          <a className="btn" href={`/lich-hen/${b.id}/lich.ics`}>Thêm vào lịch</a>
          {map && <a className="btn" href={map} target="_blank" rel="noreferrer">Chỉ đường</a>}
          <MessageLink zalo={zalo} slug={b.room.slug} />
          <ShareText text={`Lịch xem ${b.room.name}, Nhà 28: ${when}.${b.room.address ? ` Địa chỉ: ${b.room.address}` : ''}`}>Chia sẻ cho người đi cùng</ShareText>
        </div>
        <section>
          <h2>Điều gì xảy ra tiếp theo</h2>
          <ol className="k-steps">
            {pending
              ? <li><p>Bạn nhận thông báo ngay khi chủ nhà xác nhận.</p></li>
              : <li><p>{channel && `Xác nhận đã gửi qua ${channel}. `}Quản lý gọi số <span className="k-num">{c.phone}</span> để xác nhận lịch.</p></li>}
            <li><p>Trước giờ xem 1 tiếng, quản lý gọi nhắc bạn.</p></li>
            {call && <li><p>Đến nơi, bạn gọi <a href={`tel:${call}`}>{call.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3')}</a>.</p></li>}
            <li><p>Ưng phòng thì cọc 1 tháng. Hợp đồng thường 1 năm.</p></li>
            <li><p>Mang theo CCCD khi ký hợp đồng.</p></li>
          </ol>
          <div className="k-note" style={{ marginTop: 24 }}><h3>Đừng chuyển tiền cọc trước khi xem phòng và ký hợp đồng.</h3></div>
        </section>
        <p className="small muted" style={{ marginBottom: 12 }}>Cần đổi hoặc huỷ: miễn phí trước giờ xem 2 tiếng, tối đa 2 lần đổi.</p>
        <Link className="btn k-block" href={`/lich-hen/${b.id}`}>Xem, đổi hoặc huỷ lịch</Link>
        <p style={{ textAlign: 'center' }}><Link className="btn k-ghost" href={`/p/${b.room.slug}`}>Về trang phòng</Link></p>
      </div></main>
    </div>
  );
}

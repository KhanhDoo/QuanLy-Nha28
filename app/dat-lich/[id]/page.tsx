import type { Metadata } from 'next';
import { shareTags } from '@/lib/share';
import { TrackEvent } from '@/app/components/track-event';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { requireCustomer } from '@/lib/auth/customer';
import { getActiveBookingForRoom, getBookingForCustomer } from '@/lib/booking/queries';
import { dayKey, fmtDay, fmtTime } from '@/lib/booking/time';
import { bookingErrorMessage } from '@/lib/booking/errors';
import { BkTop, RoomMini } from '@/app/components/room-mini';
import { NO_PETS, UPCOMING, upcomingActive } from '@/lib/house';
import { ConfirmForm } from './confirm-form';
import { Countdown } from './countdown';

export const metadata: Metadata = { title: 'Xác nhận lịch xem phòng', ...shareTags({ title: 'Xác nhận lịch xem phòng · Nhà 28', description: 'Mở để xem giờ hẹn, chỉ đường, đổi hoặc huỷ lịch. Chỉ người đặt đăng nhập mới xem được.' }) };
export const dynamic = 'force-dynamic';

export default async function Review({ params, searchParams }: { params: { id: string }; searchParams: { loi?: string } }) {
  const c = await requireCustomer(`/dat-lich/${params.id}`);
  const b = await getBookingForCustomer(params.id, c.id);
  if (!b) notFound();
  if (b.status !== 'holding') {
    if (b.status !== 'cancelled') redirect(`/lich-hen/${b.id}`);
    const other = await getActiveBookingForRoom(c.id, b.room.id);
    if (other) redirect(other.status === 'holding' ? `/dat-lich/${other.id}` : `/lich-hen/${other.id}`);
  }
  const pick = `/p/${b.room.slug}/chon-gio`;
  const expired = b.status !== 'holding' || !b.hold_expires_at || b.hold_expires_at <= new Date() || searchParams.loi === 'HOLD_EXPIRED';
  if (expired) {
    return (
      <div className="bk">
        <BkTop back={`/p/${b.room.slug}`} />
        <main className="bk-main plain bk-wrap">
          <div className="bk-narrow">
            <div className="bk-alert" role="alert" style={{ marginTop: 8 }}>
              <h1 className="bk-h3">Hết 15 phút giữ chỗ</h1>
              <p style={{ margin: '4px 0 0' }}>{bookingErrorMessage('HOLD_EXPIRED')}</p>
            </div>
            <Link className="bk-btn bk-btn-1 full" href={`${pick}?ngay=${dayKey(b.starts_at)}`}>Chọn lại giờ</Link>
          </div>
        </main>
      </div>
    );
  }
  const now = new Date();
  const reminders = [
    upcomingActive(now) ? `${UPCOMING.items[0].label} chưa có, dự kiến xong ${UPCOMING.eta}.` : null,
    NO_PETS ? 'Nhà không nuôi thú cưng.' : null,
    'Đổi hoặc huỷ miễn phí trước giờ xem 2 tiếng. Tối đa 2 lần đổi.',
  ].filter((x): x is string => !!x);
  return (
    <div className="bk">
      <TrackEvent name="slot_held" props={{ room: b.room.slug }} once={b.id} />
      <BkTop back={`${pick}?ngay=${dayKey(b.starts_at)}`} />
      <main className="bk-main plain bk-wrap">
        <div className="bk-narrow">
          <h1 className="bk-h1" style={{ margin: '8px 0 12px' }}>Xác nhận lịch xem phòng</h1>
          <Countdown until={b.hold_expires_at!.toISOString()} expiredHref={`/dat-lich/${b.id}?loi=HOLD_EXPIRED`} />
          <section className="bk-sec" style={{ borderTop: 0, paddingTop: 24 }}>
            <div className="bk-when">
              <div><p className="muted small" style={{ margin: 0 }}>Giờ xem</p><h2 className="bk-h2">{fmtTime(b.starts_at)}, {fmtDay(b.starts_at)}</h2></div>
              <Link className="bk-link" href={`${pick}?ngay=${dayKey(b.starts_at)}`}>Sửa</Link>
            </div>
            <RoomMini name={b.room.name} cover={b.room.cover} price={b.room.price_vnd} />
          </section>
          <section className="bk-sec">
            <h2 className="bk-h2" style={{ marginBottom: 16 }}>Thông tin của bạn</h2>
            <ConfirmForm bookingId={b.id} name={c.full_name ?? ''} phone={c.phone ?? ''} phoneLocked={!!c.phone_verified} today={dayKey(now)} reminders={reminders} />
          </section>
        </div>
      </main>
    </div>
  );
}

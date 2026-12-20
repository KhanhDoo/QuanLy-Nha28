import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { TrackEvent } from '@/app/components/track-event';
import { ScrollTop } from '@/app/components/scroll-top';
import { RoomMini, TopBar } from '@/app/components/khach-ui';
import { requireCustomer } from '@/lib/auth/customer';
import { bookingErrorMessage } from '@/lib/booking/errors';
import { getActiveBookingForRoom, getBookingForCustomer } from '@/lib/booking/queries';
import { dayKey, fmtDay, fmtTime } from '@/lib/booking/time';
import { promoActive } from '@/lib/viewing';
import { ConfirmForm } from './confirm-form';
import { Countdown } from './countdown';

export const metadata: Metadata = { title: 'Xác nhận lịch xem phòng' };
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
  const expired = b.status !== 'holding' || !b.hold_expires_at || b.hold_expires_at <= new Date() || searchParams.loi === 'HOLD_EXPIRED';
  const pick = `/p/${b.room.slug}/chon-gio?ngay=${dayKey(b.starts_at)}`;
  if (expired) {
    return (
      <div className="k k-plain">
        <TopBar back={`/p/${b.room.slug}`} />
        <main className="k-wrap"><div className="k-narrow" style={{ display: 'grid', gap: 16, paddingTop: 32 }}>
          <h1>Hết 15 phút giữ chỗ</h1>
          <p className="muted">{bookingErrorMessage('HOLD_EXPIRED')}</p>
          <Link className="btn btn-primary" href={pick}>Chọn lại giờ</Link>
        </div></main>
      </div>
    );
  }
  const now = new Date();
  return (
    <div className="k k-plain">
      <TrackEvent name="slot_held" props={{ room: b.room.slug }} once={b.id} />
      <ScrollTop />
      <TopBar back={pick} />
      <main className="k-wrap"><div className="k-narrow">
        <h1 style={{ margin: '8px 0 12px' }}>Xác nhận lịch xem phòng</h1>
        <Countdown until={b.hold_expires_at!.toISOString()} expiredHref={`/dat-lich/${b.id}?loi=HOLD_EXPIRED`} />
        <section className="k-first">
          <div className="k-sum" style={{ alignItems: 'center', marginBottom: 16, padding: 0 }}>
            <div><p className="muted small">Giờ xem</p><h2>{fmtTime(b.starts_at)}, {fmtDay(b.starts_at).replace('Thứ ', 'Thứ\u00a0')}</h2></div>
            <Link className="btn k-ghost" href={pick} aria-label="Sửa giờ xem">Sửa</Link>
          </div>
          <RoomMini name={b.room.name} cover={b.room.cover} price={b.room.price_vnd} promo={promoActive(now)} />
        </section>
        <section>
          <h2>Thông tin của bạn</h2>
          <ConfirmForm bookingId={b.id} name={c.full_name ?? ''} phone={c.phone ?? ''} phoneLocked={!!c.phone_verified} today={dayKey(now)} />
        </section>
      </div></main>
    </div>
  );
}

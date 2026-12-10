import type { Metadata } from 'next';
import { TrackEvent } from '@/app/components/track-event';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { requireCustomer } from '@/lib/auth/customer';
import { getActiveBookingForRoom, getBookingForCustomer } from '@/lib/booking/queries';
import { fmtDay, fmtTime, formatVnd } from '@/lib/booking/time';
import { bookingErrorMessage } from '@/lib/booking/errors';
import { Icon } from '@/app/components/icons';
import { ConfirmForm } from './confirm-form';
import { Countdown } from './countdown';

export const metadata: Metadata = { title: 'Xem lại & đặt lịch' };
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
  if (expired) {
    return (
      <main className="page" style={{ justifyContent: 'center' }}>
        <h1 className="h1">Hết thời gian giữ chỗ</h1>
        <p className="muted" style={{ margin: 0 }}>{bookingErrorMessage('HOLD_EXPIRED')}</p>
        <Link className="btn btn-primary" href={`/p/${b.room.slug}/chon-gio`}>Chọn lại giờ</Link>
      </main>
    );
  }
  return (
    <div className="shell">
      <TrackEvent name="slot_held" props={{ room: b.room.slug }} once={b.id} />
      <div className="topbar">
        <Link className="round" href={`/p/${b.room.slug}/chon-gio`} aria-label="Quay lại"><Icon name="back" size={18} /></Link>
        <div className="topbar-title">Xem lại & đặt lịch</div>
        <span style={{ width: 36 }} />
      </div>
      <main className="shell-body">
        <div className="card" style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <div className="ph" style={{ width: 96, height: 80, borderRadius: 12, flexShrink: 0, ...(b.room.cover ? { backgroundImage: `url(${b.room.cover})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}) }} />
          <div><div className="small muted">{b.room.address ?? 'Phòng riêng'}</div><b style={{ fontSize: 16 }}>{b.room.name}</b><div>{formatVnd(b.room.price_vnd)} / tháng</div></div>
        </div>
        <Countdown until={b.hold_expires_at!.toISOString()} expiredHref={`/dat-lich/${b.id}?loi=HOLD_EXPIRED`} />
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h2 className="h2">Lịch xem của bạn</h2>
          <div className="row-line"><div><b>Thời gian</b><span className="muted">{fmtTime(b.starts_at)} – {fmtTime(b.ends_at)}, {fmtDay(b.starts_at)}</span></div><Link className="u" href={`/p/${b.room.slug}/chon-gio`}>Sửa</Link></div>
          {b.room.address && <div className="row-line"><div><b>Địa chỉ</b><span className="muted">{b.room.address}</span></div></div>}
        </section>
        <hr className="hr" />
        <ConfirmForm bookingId={b.id} name={c.full_name ?? ''} phone={c.phone ?? ''} phoneLocked={!!c.phone_verified} />
      </main>
    </div>
  );
}

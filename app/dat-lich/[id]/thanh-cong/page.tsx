import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { requireCustomer } from '@/lib/auth/customer';
import { getBookingForCustomer } from '@/lib/booking/queries';
import { fmtDay, fmtDateTime, fmtTime } from '@/lib/booking/time';
import { approvalDeadline, APPROVAL_HOURS } from '@/lib/booking/approval';
import { Icon } from '@/app/components/icons';
import { BookingExtras } from '@/app/components/booking-extras';

export const metadata: Metadata = { title: 'Đã đặt lịch' };

export default async function Done({ params }: { params: { id: string } }) {
  const c = await requireCustomer(`/dat-lich/${params.id}/thanh-cong`);
  const b = await getBookingForCustomer(params.id, c.id);
  if (!b) notFound();
  if (b.status !== 'confirmed') redirect(`/lich-hen/${b.id}`);
  const pending = b.needs_owner_approval;
  const deadline = pending && b.created_at ? approvalDeadline(new Date(b.created_at), b.starts_at) : null;
  return (
    <div className="shell">
      <main className="shell-body" style={{ paddingTop: 40 }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, textAlign: 'center' }}>
          <div style={{ width: 72, height: 72, borderRadius: 36, background: pending ? 'var(--warning)' : 'var(--success)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={pending ? 'clock' : 'check'} size={36} /></div>
          <h1 className="h1">{pending ? 'Đã gửi yêu cầu xem phòng' : 'Đã đặt lịch xem phòng'}</h1>
          {pending ? (
            <>
              <p className="muted" style={{ margin: 0 }}>Lịch này cần <b style={{ color: 'var(--ink)' }}>chủ nhà xác nhận</b>. Chủ nhà sẽ phản hồi trong vòng {APPROVAL_HOURS} giờ (08:00–21:00):</p>
              <p style={{ margin: 0, fontWeight: 700, fontSize: 18, color: 'var(--warning)' }}>trước {fmtDateTime(deadline!)}</p>
              <p className="small muted" style={{ margin: 0 }}>Bạn sẽ nhận email khi được xác nhận. Nếu tới giờ đó chưa được xác nhận, yêu cầu tự huỷ để bạn chọn giờ khác.</p>
            </>
          ) : (
            <p className="muted" style={{ margin: 0 }}>Lịch hẹn đã được gửi tới email của bạn. Quản lý sẽ gọi nhắc trước 1 giờ.</p>
          )}
        </div>
        <div className="card trip">
          <div className="ph" style={b.room.cover ? { backgroundImage: `url(${b.room.cover})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}>{b.room.cover ? null : 'Ảnh phòng'}</div>
          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <b style={{ fontSize: 16 }}>{b.room.name}</b>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Icon name="cal" size={18} />{fmtTime(b.starts_at)} – {fmtTime(b.ends_at)}, {fmtDay(b.starts_at)}</span>
            {b.room.address && <span className="muted" style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Icon name="pin" size={18} />{b.room.address}</span>}
          </div>
        </div>
        {!pending && <BookingExtras id={b.id} room={b.room.name} start={b.starts_at} end={b.ends_at} address={b.room.address} />}
      </main>
      <div className="bar">
        <Link className="btn" style={{ flex: 1 }} href="/lich-hen">Lịch hẹn của tôi</Link>
        <Link className="btn btn-primary" style={{ flex: 1 }} href={`/lich-hen/${b.id}`}>Xem chi tiết</Link>
      </div>
    </div>
  );
}

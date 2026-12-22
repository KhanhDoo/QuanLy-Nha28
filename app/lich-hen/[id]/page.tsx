import type { Metadata } from 'next';
import { shareTags } from '@/lib/share';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { requireCustomer } from '@/lib/auth/customer';
import { getActiveBookingForRoom, getBookingForCustomer } from '@/lib/booking/queries';
import { CHANGE_CUTOFF_MS, fmtDateTime, fmtDay, fmtTime } from '@/lib/booking/time';
import { approvalDeadline } from '@/lib/booking/approval';
import { Icon } from '@/app/components/icons';
import { CancelForm } from './cancel-form';
import { AddressLink } from '@/app/components/booking-extras';

export const metadata: Metadata = { title: 'Chi tiết lịch hẹn', ...shareTags({ title: 'Lịch hẹn xem phòng của bạn · Nhà 28', description: 'Mở để xem giờ hẹn, chỉ đường, đổi hoặc huỷ lịch. Chỉ người đặt đăng nhập mới xem được.' }) };
export const dynamic = 'force-dynamic';

export default async function Detail({ params, searchParams }: { params: { id: string }; searchParams: { 'da-huy'?: string; 'da-doi'?: string } }) {
  const c = await requireCustomer(`/lich-hen/${params.id}`);
  const b = await getBookingForCustomer(params.id, c.id);
  if (!b) notFound();
  if (b.status === 'holding') redirect(`/dat-lich/${b.id}`);
  // Lịch cũ đã được đổi sang giờ khác: chuyển thẳng tới lịch mới.
  const current = b.status === 'cancelled' ? await getActiveBookingForRoom(c.id, b.room.id) : null;
  if (current && b.cancel_reason === 'Đổi lịch') redirect(`/lich-hen/${current.id}`);
  const now = new Date();
  const active = b.status === 'confirmed' || b.status === 'room_held';
  const canChange = b.status === 'confirmed' && b.starts_at.getTime() - now.getTime() >= CHANGE_CUTOFF_MS && b.reschedule_count < 2;
  const late = active && b.starts_at.getTime() - now.getTime() < CHANGE_CUTOFF_MS;
  return (
    <div className="shell">
      <div className="topbar">
        <Link className="round" href="/lich-hen" aria-label="Quay lại"><Icon name="back" size={18} /></Link>
        <div className="topbar-title">Chi tiết lịch hẹn</div>
        <span style={{ width: 36 }} />
      </div>
      <main className="shell-body">
        {searchParams['da-doi'] && <p className="ok" role="status">Đã đổi lịch. Lịch mới đã được chốt.</p>}
        {searchParams['da-huy'] && <p className="ok" role="status">Đã huỷ lịch.{b.cancelled_late ? ' Lịch được ghi là huỷ muộn.' : ''}</p>}
        <div style={{ background: 'var(--ink)', color: 'var(--ink-inverse)', borderRadius: 16, padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="pill" style={{ alignSelf: 'flex-start' }}>{b.status === 'cancelled' ? 'Đã huỷ' : b.status === 'room_held' ? 'Tạm hoãn · phòng đang được giữ' : b.needs_owner_approval ? 'Chờ chủ nhà xác nhận' : b.status === 'viewed' ? 'Đã xem' : b.status === 'no_show' ? 'Vắng mặt' : 'Đã chốt'}</span>
          <div style={{ fontSize: 24, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{fmtTime(b.starts_at)} · {fmtDay(b.starts_at)}</div>
          <div style={{ opacity: 0.8 }}>{b.room.name}{active ? ' · quản lý gọi nhắc trước 1 giờ' : ''}</div>
        </div>
        {b.room.address && <div className="row-line"><div style={{ flex: 1 }}><b>Địa chỉ</b><AddressLink place={b.room} /></div></div>}
        {b.note && <div className="row-line"><div><b>Ghi chú</b><span className="muted">{b.note}</span></div></div>}
        <Link className="btn" href={`/p/${b.room.slug}/nhan-tin`}>Nhắn quản lý</Link>
        {b.status === 'cancelled' && b.cancelled_by === 'staff' && b.cancel_reason && (
          <p className="note" style={{ margin: 0, color: 'var(--danger)' }}>Lịch bị huỷ: {b.cancel_reason}. Xin lỗi vì sự bất tiện — nhắn quản lý để được giới thiệu phòng khác còn trống.</p>
        )}
        {b.status === 'cancelled' && (current
          ? <Link className="btn btn-primary" href={`/lich-hen/${current.id}`}>Xem lịch hiện tại của bạn ({fmtTime(current.starts_at)} · {fmtDay(current.starts_at)})</Link>
          : !/cho thuê|sửa chữa/.test(b.cancel_reason ?? '') && <Link className="btn btn-primary" href={`/p/${b.room.slug}/chon-gio`}>Đặt lại lịch xem phòng này</Link>)}
        {active && b.needs_owner_approval && b.created_at && (
          <p className="note" style={{ margin: 0, color: 'var(--warning)' }}>Đang chờ chủ nhà xác nhận — chủ nhà sẽ phản hồi <b>trước {fmtDateTime(approvalDeadline(new Date(b.created_at), b.starts_at))}</b>. Nếu chưa được xác nhận trước giờ đó, yêu cầu tự huỷ để bạn chọn giờ khác.</p>
        )}
        {b.status === 'room_held' && <p className="note" style={{ margin: 0, color: 'var(--warning)' }}>Phòng đang được giữ cho một khách khác. Nếu khách đó không thuê, lịch của bạn tự khôi phục đúng giờ cũ và bạn nhận email báo. Bạn vẫn có thể huỷ lịch hoặc nhắn quản lý.</p>}
        {active && (
          <>
            <p className="note" style={{ margin: 0 }}>Người dẫn chờ tối đa 15 phút. Đổi lịch được trước 2 giờ, còn {2 - b.reschedule_count} lần.</p>
            {canChange
              ? <Link className="btn btn-primary" href={`/p/${b.room.slug}/chon-gio?doi=${b.id}`}>Đổi lịch</Link>
              : <button className="btn" disabled>{b.reschedule_count >= 2 ? 'Đã đổi đủ 2 lần' : 'Còn dưới 2 giờ, không đổi được'}</button>}
            <CancelForm bookingId={b.id} late={late} />
          </>
        )}
      </main>
    </div>
  );
}

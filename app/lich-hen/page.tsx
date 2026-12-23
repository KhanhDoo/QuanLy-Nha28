import type { Metadata } from 'next';
import { shareTags } from '@/lib/share';
import Link from 'next/link';
import { requireCustomer } from '@/lib/auth/customer';
import { listCustomerBookings } from '@/lib/booking/queries';
import { fmtDay, fmtTime } from '@/lib/booking/time';
import { customerSignOut } from '@/app/khach-actions';

export const metadata: Metadata = { title: 'Lịch hẹn của tôi', ...shareTags({ title: 'Lịch hẹn xem phòng của bạn · Nhà 28', description: 'Mở để xem giờ hẹn, chỉ đường, đổi hoặc huỷ lịch. Chỉ người đặt đăng nhập mới xem được.' }) };
export const dynamic = 'force-dynamic';

const LABEL: Record<string, [string, string]> = {
  confirmed: ['Đã chốt', 'var(--success)'], room_held: ['Tạm hoãn · phòng đang được giữ', 'var(--warning)'],
  viewed: ['Đã xem', 'var(--ink-muted)'], no_show: ['Vắng mặt', 'var(--danger)'], cancelled: ['Đã huỷ', 'var(--ink-muted)'],
};

export default async function MyBookings() {
  const c = await requireCustomer('/lich-hen');
  const all = await listCustomerBookings(c.id);
  const now = new Date();
  const upcoming = all.filter((b) => (b.status === 'confirmed' || b.status === 'room_held') && b.ends_at > now).sort((a, b) => +a.starts_at - +b.starts_at);
  const past = all.filter((b) => !upcoming.includes(b));
  return (
    <div className="shell">
      <main className="shell-body" style={{ paddingTop: 24 }}>
        <div>
          <h1 className="h1" style={{ fontSize: 28 }}>Lịch hẹn</h1>
          <p className="small muted" style={{ margin: 0 }}>{upcoming.length} / 2 lịch đang chờ · tối đa 2 phòng khác nhau</p>
        </div>
        {upcoming.length === 0 && <p className="note" style={{ margin: 0 }}>Bạn chưa có lịch nào sắp tới. Mở đường dẫn phòng quản lý gửi để đặt lịch xem.</p>}
        {upcoming.map((b) => (
          <Link key={b.id} href={`/lich-hen/${b.id}`} className="card trip">
 <div className="ph" style={b.room.cover ? { backgroundImage: `url(${b.room.cover})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}>{b.room.cover ? null : 'Ảnh phòng'}<span className="tag" style={{ color: LABEL[b.status][1] }}>{b.needs_owner_approval ? 'Chờ chủ nhà xác nhận' : LABEL[b.status][0]}</span></div>
            <div style={{ padding: '14px 16px 16px' }}>
              <b style={{ fontSize: 16 }}>{b.room.name}</b>
              <div className="muted small">{b.room.address}</div>
              <div style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{fmtTime(b.starts_at)} · {fmtDay(b.starts_at)}</div>
            </div>
          </Link>
        ))}
        {past.length > 0 && (
          <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h2 className="h2">Lịch cũ & đã huỷ</h2>
            {past.map((b) => (
              <Link key={b.id} href={`/lich-hen/${b.id}`} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, textDecoration: 'none', color: 'var(--ink)', padding: '8px 0', borderTop: '1px solid var(--border-subtle)' }}>
                <span><b>{b.room.name}</b><span className="small muted"> · {fmtTime(b.starts_at)} {fmtDay(b.starts_at)}</span></span>
                <span className="small" style={{ color: LABEL[b.status]?.[1], textAlign: 'right' }}>{LABEL[b.status]?.[0] ?? b.status}{b.status === 'cancelled' && b.cancelled_by !== 'customer' && b.cancel_reason ? <><br />{b.cancel_reason}</> : null}</span>
              </Link>
            ))}
          </section>
        )}
        <form action={customerSignOut}><button className="btn" type="submit">Đăng xuất</button></form>
      </main>
    </div>
  );
}

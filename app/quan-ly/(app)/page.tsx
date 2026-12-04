import Link from 'next/link';
import { requireStaff } from '@/lib/auth/server';
import { listFollowups, listStaffBookings, type StaffBooking } from '@/lib/staff/queries';
import { FollowupList } from '../_ui/followups';
import { todoGroup, callDue, type TodoGroup } from '@/lib/staff/todo';
import { allowed } from '@/lib/staff/scope';
import { dayKey, fmtDate, fmtDay, fmtTime } from '@/lib/booking/time';
import { approvalDeadline } from '@/lib/booking/approval';
import { Icon } from '@/app/components/icons';
import { Flash, Head } from '../_ui/bits';
import { AutoRefresh } from '@/app/components/auto-refresh';

export const metadata = { title: 'Việc cần làm' };
export const dynamic = 'force-dynamic';

const GROUPS: { key: TodoGroup; title: string; hint: string }[] = [
  { key: 'result', title: 'Cần ghi kết quả', hint: 'Đã tới giờ xem — ghi khách đã xem hay vắng mặt.' },
  { key: 'approve', title: 'Cần chủ nhà xác nhận', hint: 'Khách từng vắng mặt — xác nhận trong 2 giờ (08:00–21:00), quá hạn lịch tự huỷ.' },
  { key: 'call', title: 'Cần gọi nhắc', hint: 'Gọi khách trước giờ xem 1 giờ.' },
  { key: 'upcoming', title: 'Sắp tới', hint: '' },
];

/** QL-33: danh sách tự xếp từ gần đến xa, gom theo việc cần làm. */
export default async function Todo({ searchParams }: { searchParams: { ok?: string; loi?: string } }) {
  const ctx = await requireStaff();
  const now = new Date();
  const isOwner = ctx.staff.role === 'owner';
  const [bookings, followups] = await Promise.all([
    listStaffBookings(ctx, { from: new Date(now.getTime() - 3 * 86400_000), to: new Date(now.getTime() + 14 * 86400_000), statuses: ['confirmed', 'room_held'] }),
    listFollowups(ctx),
  ]);
  const groups = new Map<TodoGroup, StaffBooking[]>();
  for (const b of bookings) {
    const g = todoGroup(b, now, isOwner);
    if (g) groups.set(g, [...(groups.get(g) ?? []), b]);
  }
  const urgent = followups.length + (groups.get('result')?.length ?? 0) + (groups.get('approve')?.length ?? 0) + (groups.get('call')?.length ?? 0);
  const today = dayKey(now);
  const tomorrow = dayKey(new Date(now.getTime() + 86400_000));
  const todayCount = bookings.filter((b) => dayKey(b.starts_at) === today && b.starts_at > now).length;
  const weekCount = bookings.filter((b) => b.starts_at > now && b.starts_at.getTime() - now.getTime() < 7 * 86400_000).length;
  const dayName = (d: Date) => { const k = dayKey(d); return k === today ? <><em>Hôm nay</em> · {fmtDay(d)}</> : k === tomorrow ? <><em>Ngày mai</em> · {fmtDay(d)}</> : fmtDay(d); };
  const ACCENT: Record<string, string> = { result: 'accent-red', approve: 'accent-amber', call: 'accent-blue', upcoming: '' };

  const Row = ({ b, g }: { b: StaffBooking; g: TodoGroup }) => (
    <div className={`appt ${ACCENT[g]}`}>
      <Link className="appt-main" href={`/quan-ly/lich-hen/${b.id}`}>
        <span className="time"><b>{fmtTime(b.starts_at)}</b><small>60 phút</small></span>
        <span className="who">
          <b>{b.customer.full_name ?? 'Khách'}</b>
          <span className="meta">
            <span className="room-pill">{b.room.name}</span>
            {b.customer.phone && <span>{b.customer.phone}{b.customer.phone_verified ? ' ✓' : ''}</span>}
          </span>
          {(g === 'call' || g !== 'upcoming' || b.source === 'staff' || b.status === 'room_held' || b.call_result === 'confirmed') && (
            <span style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {g === 'result' && <span className="chip bad">Đã tới giờ · ghi kết quả</span>}
              {g === 'approve' && (() => { const dl = approvalDeadline(b.created_at, b.starts_at); return <span className={`chip ${dl < now ? 'bad' : 'warn'}`}>{dl < now ? 'Quá hạn duyệt' : `Duyệt trước ${fmtTime(dl)} ${dayKey(dl) === today ? '' : fmtDate(dl)}`}</span>; })()}
              {g === 'call' && (callDue(b, now) ? <span className="chip bad">Tới giờ gọi nhắc</span> : b.call_attempts > 0 ? <span className="chip warn">Đã gọi {b.call_attempts} lần</span> : <span className="chip brand">Gọi trước 1 giờ</span>)}
              {g === 'upcoming' && b.call_result === 'confirmed' && <span className="chip ok">Khách đã xác nhận</span>}
              {b.status === 'room_held' && <span className="chip warn">Tạm hoãn · phòng đang giữ</span>}
              {b.source === 'staff' && <span className="chip">Đặt giúp</span>}
            </span>
          )}
        </span>
      </Link>
      {b.customer.phone && <a className="call-btn" href={`tel:${b.customer.phone}`} aria-label={`Gọi ${b.customer.full_name ?? 'khách'}`}><Icon name="phone" size={18} /></a>}
    </div>
  );

  return (
    <main className="staff-body">
      <AutoRefresh every={60} />
      <Head title="Việc cần làm" action={
        <div className="btn-row">
          <Link className="round" href="/quan-ly/tim" aria-label="Tìm khách"><Icon name="search" size={18} /></Link>
          {allowed(ctx, 'manage_bookings') && <Link className="btn btn-sm" href="/quan-ly/dat-giup"><Icon name="plus" size={16} />Đặt giúp</Link>}
        </div>
      } />
      <p className="muted" style={{ margin: '-10px 0 0', fontSize: 14 }}>{fmtDay(now)}</p>
      <Flash {...searchParams} />
      <div className="stats">
        <div className={`stat ${urgent ? 'hot' : 'good'}`}><b>{urgent || '✓'}</b><span>{urgent ? 'Việc cần làm ngay' : 'Không có việc gấp'}</span></div>
        <div className="stat"><b>{todayCount}</b><span>Lịch còn lại hôm nay</span></div>
        <div className="stat"><b>{weekCount}</b><span>Lịch 7 ngày tới</span></div>
      </div>
      <FollowupList items={followups} back="/quan-ly" />
      {GROUPS.map(({ key, title, hint }) => {
        const list = groups.get(key) ?? [];
        if (!list.length && key !== 'upcoming') return null;
        return (
          <section key={key} className="group">
            <div className="group-head"><h2 className="section-title">{title}<span className="chip">{list.length}</span></h2>{hint && <small>{hint}</small>}</div>
            {list.length ? list.map((b, i) => (
              <div key={b.id} style={{ display: 'contents' }}>
                {key === 'upcoming' && (i === 0 || dayKey(list[i - 1].starts_at) !== dayKey(b.starts_at)) && <div className="day-label">{dayName(b.starts_at)}</div>}
                <Row b={b} g={key} />
              </div>
            )) : <div className="empty-box">Chưa có lịch nào sắp tới. Gửi đường dẫn phòng cho khách để họ tự đặt.</div>}
          </section>
        );
      })}
    </main>
  );
}

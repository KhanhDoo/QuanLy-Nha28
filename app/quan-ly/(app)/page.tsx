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
import { listStaffRooms } from '@/lib/staff/queries';
import { roomCoverage } from '@/lib/staff/coverage';

export const metadata = { title: 'Việc cần làm' };
export const dynamic = 'force-dynamic';

const GROUPS: { key: TodoGroup; title: string; hint: string }[] = [
  { key: 'result', title: 'Cần ghi kết quả', hint: 'Đã tới giờ xem — ghi khách đã xem hay vắng mặt.' },
  { key: 'approve', title: 'Cần chủ nhà xác nhận', hint: 'Khách từng vắng mặt — xác nhận trong 2 giờ (08:00–21:00), quá hạn lịch tự huỷ.' },
  { key: 'call', title: 'Cần gọi nhắc', hint: 'Gọi khách trước giờ xem 1 giờ.' },
  { key: 'upcoming', title: 'Sắp tới', hint: '' },
];

/** QL-33: danh sách tự xếp từ gần đến xa, gom theo việc cần làm. */
export default async function Todo({ searchParams }: { searchParams: { ok?: string; loi?: string; tab?: string } }) {
  const tab = searchParams.tab === 'sap-toi' ? 'upcoming' : 'today';
  const ctx = await requireStaff();
  const now = new Date();
  const isOwner = ctx.staff.role === 'owner';
  const [bookings, followups, rooms] = await Promise.all([
    listStaffBookings(ctx, { from: new Date(now.getTime() - 3 * 86400_000), to: new Date(now.getTime() + 14 * 86400_000), statuses: ['confirmed', 'room_held'] }),
    listFollowups(ctx),
    listStaffRooms(ctx),
  ]);
  // Phòng còn trống nhưng lịch rảnh chỉ mở chưa tới 7 ngày → nhắc mở lịch tuần tới.
  const openRooms = rooms.filter((r) => r.status === 'trong' && r.link_enabled && allowed(ctx, 'edit_availability', r.id));
  const cover = await roomCoverage(openRooms.map((r) => r.id));
  const shortRooms = openRooms.map((r) => ({ r, c: cover.get(r.id)! })).filter(({ c }) => c.days < 7);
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
  // Tên ngày to, đậm; ngày tháng nhỏ, xám ở dòng dưới — phân biệt bằng cỡ chữ thay vì màu.
  const dayName = (d: Date) => {
    const k = dayKey(d);
    const full = fmtDay(d); const [wd, date] = full.split(', ');
    return <><span className="day-name">{k === today ? 'Hôm nay' : k === tomorrow ? 'Ngày mai' : wd}</span><span className="day-date">{k === today || k === tomorrow ? full : date}</span></>;
  };
  const ACCENT: Record<string, string> = { result: 'accent-red', approve: 'accent-amber', call: 'accent-dark', upcoming: '' };
  const upcomingAll = groups.get('upcoming') ?? [];
  const upToday = upcomingAll.filter((b) => dayKey(b.starts_at) === today);
  const upLater = upcomingAll.filter((b) => dayKey(b.starts_at) !== today);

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
      <nav className="pill-tabs" aria-label="Xem theo">
        <Link href="/quan-ly" aria-current={tab === 'today' ? 'page' : undefined}>Hôm nay{urgent ? <span className="tab-dot" aria-label={`${urgent} việc gấp`}>{urgent}</span> : null}</Link>
        <Link href="/quan-ly?tab=sap-toi" aria-current={tab === 'upcoming' ? 'page' : undefined}>Sắp tới{upLater.length ? <span className="tab-count">{upLater.length}</span> : null}</Link>
      </nav>
      <Flash {...searchParams} />
      {tab === 'today' ? (
        <>
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>{fmtDay(now)} · {todayCount} lịch còn lại hôm nay · {weekCount} lịch 7 ngày tới</p>
          <FollowupList items={followups} back="/quan-ly" />
          {shortRooms.length > 0 && (
            <Link href="/quan-ly/lich/mo-lich" className="notice">
              <Icon name="cal" size={22} />
              <span className="grow"><b>Mở lịch rảnh tuần tới</b>
                <span>{shortRooms.map(({ r, c }) => `${r.name}: ${c.last ? `còn ${c.days} ngày` : 'chưa mở giờ nào'}`).join(' · ')}</span>
              </span>
              <Icon name="chev" size={18} />
            </Link>
          )}
          {GROUPS.filter((g) => g.key !== 'upcoming').map(({ key, title, hint }) => {
            const list = groups.get(key) ?? [];
            if (!list.length) return null;
            return (
              <section key={key} className="group">
                <div className="group-head"><h2 className="section-title">{title}<span className="chip">{list.length}</span></h2>{hint && <small>{hint}</small>}</div>
                {list.map((b) => <Row key={b.id} b={b} g={key} />)}
              </section>
            );
          })}
          <section className="group">
            <h2 className="section-title">Lịch còn lại hôm nay<span className="chip">{upToday.length}</span></h2>
            {upToday.length ? upToday.map((b) => <Row key={b.id} b={b} g="upcoming" />) : (
              <div className="empty-state">
                <b>{urgent ? 'Không còn lịch xem nào khác hôm nay' : 'Hôm nay không có việc gì'}</b>
                <span>{upLater.length ? <Link className="u" href="/quan-ly?tab=sap-toi">Xem {upLater.length} lịch sắp tới</Link> : 'Gửi đường dẫn phòng cho khách để họ tự đặt lịch.'}</span>
              </div>
            )}
          </section>
        </>
      ) : (
        <section className="group">
          {upLater.length ? upLater.map((b, i) => (
            <div key={b.id} style={{ display: 'contents' }}>
              {(i === 0 || dayKey(upLater[i - 1].starts_at) !== dayKey(b.starts_at)) && <div className="day-label">{dayName(b.starts_at)}</div>}
              <Row b={b} g="upcoming" />
            </div>
          )) : (
            <div className="empty-state"><b>Chưa có lịch sắp tới</b><span>Gửi đường dẫn phòng cho khách để họ tự đặt lịch.</span></div>
          )}
        </section>
      )}
    </main>
  );
}

import Link from 'next/link';
import { requireStaff } from '@/lib/auth/server';
import { listFollowups, listStaffBookings, type StaffBooking } from '@/lib/staff/queries';
import { FollowupList } from '../_ui/followups';
import { todoGroup, callDue, type TodoGroup } from '@/lib/staff/todo';
import { allowed } from '@/lib/staff/scope';
import { dayKey, fmtDay, fmtTime } from '@/lib/booking/time';
import { Icon } from '@/app/components/icons';
import { Flash, Head } from '../_ui/bits';
import { AutoRefresh } from '@/app/components/auto-refresh';

export const metadata = { title: 'Việc cần làm' };
export const dynamic = 'force-dynamic';

const GROUPS: { key: TodoGroup; title: string; hint: string }[] = [
  { key: 'result', title: 'Cần ghi kết quả', hint: 'Đã tới giờ xem — ghi khách đã xem hay vắng mặt.' },
  { key: 'approve', title: 'Cần chủ nhà xác nhận', hint: 'Khách từng vắng mặt đặt lịch mới.' },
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
  return (
    <main className="staff-body">
      <AutoRefresh every={60} />
      <Head title="Việc cần làm" action={
        <div className="btn-row">
          <Link className="round" href="/quan-ly/tim" aria-label="Tìm khách"><Icon name="search" size={18} /></Link>
          {allowed(ctx, 'manage_bookings') && <Link className="btn btn-sm" href="/quan-ly/dat-giup"><Icon name="plus" size={16} />Đặt giúp</Link>}
        </div>
      } />
      <Flash {...searchParams} />
      <p className="muted" style={{ margin: 0 }}>
        {urgent ? <><b style={{ color: 'var(--ink)' }}>{urgent} việc</b> cần làm ngay · </> : 'Không có việc gấp · '}
        {bookings.length} lịch trong 14 ngày tới
      </p>
      <FollowupList items={followups} back="/quan-ly" />
      {GROUPS.map(({ key, title, hint }) => {
        const list = groups.get(key) ?? [];
        if (!list.length && key !== 'upcoming') return null;
        return (
          <section key={key} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h2 className="section-title">{title}<span className="chip">{list.length}</span></h2>
            {hint && <span className="small muted">{hint}</span>}
            {list.length ? (
              <div className="list">
                {list.map((b, i) => {
                  const showDay = key === 'upcoming' && (i === 0 || dayKey(list[i - 1].starts_at) !== dayKey(b.starts_at));
                  return (
                    <div key={b.id} style={{ display: 'contents' }}>
                      {showDay && <div className="item" style={{ background: 'var(--surface-sunken)', fontSize: 13, fontWeight: 700, padding: '6px 14px' }}>{fmtDay(b.starts_at)}</div>}
                      <div className="item" style={{ paddingRight: 8 }}>
                        <Link href={`/quan-ly/lich-hen/${b.id}`} style={{ display: 'flex', gap: 12, alignItems: 'center', flex: 1, minWidth: 0, color: 'inherit', textDecoration: 'none' }}>
                        <span className="t">{fmtTime(b.starts_at)}</span>
                        <span className="grow">
                          <b>{b.customer.full_name ?? 'Khách'}</b>
                          <div className="sub">{b.room.name}{key !== 'upcoming' ? ` · ${fmtDay(b.starts_at)}` : ''}{b.customer.phone ? ` · ${b.customer.phone}` : ''}</div>
                          {(key === 'call' || b.source === 'staff' || b.status === 'room_held' || (key === 'upcoming' && b.call_result === 'confirmed')) && (
                            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 4 }}>
                              {key === 'call' && (callDue(b, now) ? <span className="chip warn">Tới giờ gọi</span> : b.call_attempts > 0 ? <span className="chip">Đã gọi {b.call_attempts} lần</span> : <span className="chip">Gọi trước 1 giờ</span>)}
                              {key === 'upcoming' && b.call_result === 'confirmed' && <span className="chip ok">Khách đã xác nhận</span>}
                              {b.status === 'room_held' && <span className="chip warn">Tạm hoãn · phòng đang giữ</span>}
                              {b.source === 'staff' && <span className="chip">Đặt giúp</span>}
                            </div>
                          )}
                        </span>
                        </Link>
                        {b.customer.phone && <a className="round" href={`tel:${b.customer.phone}`} aria-label={`Gọi ${b.customer.full_name ?? 'khách'}`} style={key === 'call' ? { background: 'var(--ink)', color: 'var(--ink-inverse)', borderColor: 'var(--ink)' } : undefined}><Icon name="phone" size={16} /></a>}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : <div className="empty-box">Chưa có lịch nào sắp tới. Gửi đường dẫn phòng cho khách để họ tự đặt.</div>}
          </section>
        );
      })}
    </main>
  );
}

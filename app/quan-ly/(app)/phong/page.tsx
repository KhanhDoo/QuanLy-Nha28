import Link from 'next/link';
import { requireStaff } from '@/lib/auth/server';
import { listStaffBookings, listStaffRooms } from '@/lib/staff/queries';
import { allowed } from '@/lib/staff/scope';
import { formatVnd } from '@/lib/booking/time';
import { Icon } from '@/app/components/icons';
import { Flash, Head, RoomChip } from '../../_ui/bits';

export const metadata = { title: 'Phòng' };
export const dynamic = 'force-dynamic';

export default async function Rooms({ searchParams }: { searchParams: { ok?: string; loi?: string } }) {
  const ctx = await requireStaff();
  const now = new Date();
  const [rooms, upcoming] = await Promise.all([
    listStaffRooms(ctx),
    listStaffBookings(ctx, { from: now, to: new Date(now.getTime() + 14 * 86400_000), statuses: ['confirmed', 'room_held'] }),
  ]);
  const count = new Map<string, number>();
  for (const b of upcoming) count.set(b.room.id, (count.get(b.room.id) ?? 0) + 1);
  return (
    <main className="staff-body">
      <Head title={ctx.staff.role === 'owner' ? 'Tất cả phòng' : 'Phòng được giao'} action={allowed(ctx, 'admin') ? <Link className="btn btn-sm" href="/quan-ly/phong/moi"><Icon name="plus" size={16} />Thêm phòng</Link> : undefined} />
      <Flash {...searchParams} />
      {rooms.some((r) => allowed(ctx, 'edit_availability', r.id)) && (
        <Link className="notice" href="/quan-ly/phong/lich-tuan"><Icon name="cal" size={22} /><span className="grow"><b>Lịch rảnh tuần tới</b><span>Mở giờ cho nhiều phòng cùng lúc, hoặc chép lịch tuần này</span></span><Icon name="chev" size={18} /></Link>
      )}
      {rooms.length ? (
        <div className="list">
          {rooms.map((r) => (
            <Link key={r.id} className="item" href={`/quan-ly/phong/${r.id}`}>
              <span className="grow">
                <b>{r.name}</b>
                <div className="sub">{formatVnd(r.price_vnd)}/tháng · {count.get(r.id) ?? 0} lịch sắp tới{r.link_enabled ? '' : ' · đường dẫn đang tắt'}</div>
              </span>
              <RoomChip status={r.status} />
              <Icon name="chev" size={18} />
            </Link>
          ))}
        </div>
      ) : <div className="empty-box">{ctx.staff.role === 'owner' ? 'Chưa có phòng. Bấm “Thêm phòng”.' : 'Chủ nhà chưa giao phòng nào cho bạn.'}</div>}
    </main>
  );
}

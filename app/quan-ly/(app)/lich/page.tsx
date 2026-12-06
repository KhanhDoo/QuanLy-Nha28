import Link from 'next/link';
import { requireStaff } from '@/lib/auth/server';
import { listStaffBookings, listStaffRooms } from '@/lib/staff/queries';
import { MONTH_NAMES, monthGrid, monthKey, monthRange, parseMonth, shiftMonth } from '@/lib/staff/calendar';
import { dayKey, fmtDay, fmtTime } from '@/lib/booking/time';
import { Icon } from '@/app/components/icons';
import { AutoRefresh } from '@/app/components/auto-refresh';
import { Head, StatusChip } from '../../_ui/bits';
import { allowed, roomScope } from '@/lib/staff/scope';
import { roomCoverage } from '@/lib/staff/coverage';
import { createSupabaseAdmin } from '@/lib/supabase/admin';

export const metadata = { title: 'Lịch theo tháng' };
export const dynamic = 'force-dynamic';

const DOW = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const WD_SHORT: Record<string, string> = { 'Chủ nhật': 'CN', 'Thứ Hai': 'T2', 'Thứ Ba': 'T3', 'Thứ Tư': 'T4', 'Thứ Năm': 'T5', 'Thứ Sáu': 'T6', 'Thứ Bảy': 'T7' };
/** "T3 08/12" */
const shortDay = (d: Date) => { const [wd, date] = fmtDay(d).split(', '); return `${WD_SHORT[wd] ?? wd} ${date.slice(0, 5)}`; };

/** QL-10: lịch tháng, ngày có lịch hẹn hiện ngay trong ô; bấm ngày để xem chi tiết. */
export default async function Calendar({ searchParams }: { searchParams: { thang?: string; ngay?: string; phong?: string } }) {
  const ctx = await requireStaff();
  const now = new Date();
  const { y, m } = parseMonth(searchParams.thang, now);
  const { from, to } = monthRange(y, m);
  const roomId = searchParams.phong && /^[0-9a-f-]{36}$/.test(searchParams.phong) ? searchParams.phong : undefined;
  const [bookings, rooms] = await Promise.all([
    listStaffBookings(ctx, { from, to, statuses: ['confirmed', 'room_held', 'viewed', 'no_show'], roomId }),
    listStaffRooms(ctx),
  ]);
  // Giờ trống theo ngày (đã mở, chưa ai đặt) và mỗi phòng đã mở lịch tới ngày nào.
  const scopeIds = roomId ? [roomId] : (roomScope(ctx) ?? rooms.map((r) => r.id));
  const liveRooms = rooms.filter((r) => scopeIds.includes(r.id) && r.status !== 'da_thue');
  const [{ data: slotRows }, { data: busyRows }, cover] = await Promise.all([
    createSupabaseAdmin().from('availability_slots').select('id, starts_at').in('room_id', scopeIds).eq('active', true)
      .gte('starts_at', (from > now ? from : now).toISOString()).lt('starts_at', to.toISOString()).limit(5000),
    createSupabaseAdmin().from('bookings').select('slot_id').in('room_id', scopeIds).in('status', ['holding', 'confirmed', 'room_held']).gte('starts_at', now.toISOString()),
    roomCoverage(liveRooms.map((r) => r.id)),
  ]);
  const takenSlots = new Set((busyRows ?? []).map((b) => b.slot_id as string));
  const freeByDay = new Map<string, number>();
  for (const sl of slotRows ?? []) if (!takenSlots.has(sl.id as string)) { const k = dayKey(new Date(sl.starts_at as string)); freeByDay.set(k, (freeByDay.get(k) ?? 0) + 1); }
  const canOpen = liveRooms.some((r) => allowed(ctx, 'edit_availability', r.id));
  const byDay = new Map<string, typeof bookings>();
  for (const b of bookings) { const k = dayKey(b.starts_at); byDay.set(k, [...(byDay.get(k) ?? []), b]); }
  const today = dayKey(now);
  const mk = monthKey(y, m);
  const selected = searchParams.ngay?.startsWith(mk) ? searchParams.ngay : today.startsWith(mk) ? today : null;
  const q = (o: { thang?: string; ngay?: string | null; phong?: string | null }) => {
    const p = new URLSearchParams();
    p.set('thang', o.thang ?? mk);
    const n = o.ngay === undefined ? selected : o.ngay; if (n) p.set('ngay', n);
    const r = o.phong === undefined ? roomId : o.phong; if (r) p.set('phong', r);
    return `/quan-ly/lich?${p}`;
  };
  const prev = shiftMonth(y, m, -1); const next = shiftMonth(y, m, 1);
  const dayList = selected ? byDay.get(selected) ?? [] : [];

  return (
    <main className="staff-body">
      <AutoRefresh every={60} />
      <Head title={`${MONTH_NAMES[m - 1]}, ${y}`} action={
        <div className="btn-row">
          {canOpen && <Link className="btn btn-sm btn-primary" href="/quan-ly/lich/mo-lich"><Icon name="plus" size={16} />Mở lịch rảnh</Link>}
          <Link className="btn btn-sm" href="/quan-ly/lich">Hôm nay</Link>
          <Link className="round" href={q({ thang: monthKey(prev.y, prev.m), ngay: null })} aria-label="Tháng trước"><Icon name="back" size={18} /></Link>
          <Link className="round" href={q({ thang: monthKey(next.y, next.m), ngay: null })} aria-label="Tháng sau"><Icon name="chev" size={18} /></Link>
        </div>
      } />
      {rooms.length > 1 && (
        <nav className="seg" aria-label="Lọc theo phòng">
          <Link href={q({ phong: null })} aria-current={!roomId ? 'true' : undefined}>Tất cả phòng</Link>
          {rooms.map((r) => <Link key={r.id} href={q({ phong: r.id })} aria-current={roomId === r.id ? 'true' : undefined}>{r.name}</Link>)}
        </nav>
      )}
      {liveRooms.length > 0 && (
        <div className="cover-list">
          {liveRooms.map((r) => {
            const c = cover.get(r.id);
            const short = !c?.last || c.days < 7;
            return (
              <span key={r.id} className={`cover${short && r.status === 'trong' ? ' short' : ''}`}>
                <b>{r.name}</b> {c?.last ? `mở tới ${shortDay(c.last)}` : 'chưa mở giờ'}
              </span>
            );
          })}
        </div>
      )}
      <div className="cal" role="grid" aria-label="Lịch tháng">
        {DOW.map((d) => <div key={d} className="dow" role="columnheader">{d}</div>)}
        {monthGrid(y, m).flat().map((k, i) => {
          if (!k) return <div key={`x${i}`} className="cell off" />;
          const list = byDay.get(k) ?? [];
          const free = freeByDay.get(k) ?? 0;
          const past = k < today;
          const closed = !past && free === 0 && list.length === 0;
          return (
            <Link key={k} href={q({ ngay: k })} className={`cell${k === today ? ' today' : ''}${past ? ' past' : ''}${closed ? ' closed' : ''}`} aria-current={k === selected ? 'date' : undefined}
              aria-label={`Ngày ${Number(k.slice(8))}, ${list.length} lịch${past ? ', đã qua' : `, ${free} giờ trống`}`}>
              <span className="n">{Number(k.slice(8))}</span>
              {list.slice(0, 2).map((b) => <span key={b.id} className={`ev${b.needs_owner_approval ? ' warn' : ''}`}>{fmtTime(b.starts_at)}</span>)}
              {list.length > 2 && <span className="more">+{list.length - 2}</span>}
              {!past && free > 0 && <span className="open">{free} trống</span>}
            </Link>
          );
        })}
      </div>
      {selected && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h2 className="section-title">{fmtDay(new Date(`${selected}T05:00:00Z`))}<span className="chip">{dayList.length}</span></h2>
          {dayList.length ? (
            <div className="list">
              {dayList.map((b) => (
                <Link key={b.id} className="item" href={`/quan-ly/lich-hen/${b.id}`}>
                  <span className="t">{fmtTime(b.starts_at)}</span>
                  <span className="grow"><b>{b.customer.full_name ?? 'Khách'}</b><div className="sub">{b.room.name}{b.customer.phone ? ` · ${b.customer.phone}` : ''}</div></span>
                  <StatusChip status={b.status} />
                </Link>
              ))}
            </div>
          ) : <div className="empty-box">Không có lịch hẹn ngày này.</div>}
        </section>
      )}
    </main>
  );
}

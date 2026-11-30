import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireStaff } from '@/lib/auth/server';
import { getStaffRoom, listRoomSlots } from '@/lib/staff/queries';
import { allowed } from '@/lib/staff/scope';
import { dayKey, fmtDay, fmtTime } from '@/lib/booking/time';
import { Submit } from '@/app/components/submit';
import { Flash, Head } from '../../../../_ui/bits';
import { removeSlot } from '../../../actions';
import { AvailabilityEditor, type Existing } from './editor';

export const metadata = { title: 'Lịch rảnh' };
export const dynamic = 'force-dynamic';


/** QL-05: lịch rảnh theo phòng — thêm nhiều giờ cho nhiều ngày một lúc, gỡ giờ chưa có lịch. */
export default async function Availability({ params, searchParams }: { params: { id: string }; searchParams: { ok?: string; loi?: string } }) {
  const ctx = await requireStaff();
  const room = await getStaffRoom(ctx, params.id);
  if (!room) notFound();
  const now = new Date();
  const days = Array.from({ length: 14 }, (_, i) => new Date(now.getTime() + i * 86400_000));
  const slots = await listRoomSlots(room.id, now, new Date(now.getTime() + 45 * 86400_000));
  const byDay = new Map<string, typeof slots>();
  for (const s of slots) { const k = dayKey(s.starts_at); byDay.set(k, [...(byDay.get(k) ?? []), s]); }
  const canEdit = allowed(ctx, 'edit_availability', room.id);
  const existing: Existing = {};
  for (const sl of slots) (existing[dayKey(sl.starts_at)] ??= []).push({ time: fmtTime(sl.starts_at), busy: !!sl.booking });
  const path = `/quan-ly/phong/${room.id}/lich-ranh`;
  return (
    <main className="staff-body">
      <Head title="Lịch rảnh" back={`/quan-ly/phong/${room.id}`} />
      <p className="muted" style={{ margin: 0 }}>{room.name} · mỗi buổi xem 60 phút · khách đặt được giờ cách hiện tại 4 giờ – 7 ngày</p>
      <Flash {...searchParams} />

      {canEdit && (
        <details className="card" open>
          <summary style={{ cursor: 'pointer', fontWeight: 700 }}>+ Mở giờ rảnh theo ngày</summary>
          <div style={{ marginTop: 12 }}>
            <AvailabilityEditor roomId={room.id} today={dayKey(now)} path={path} existing={existing} />
          </div>
        </details>
      )}
      <h2 className="section-title">Giờ đã mở 14 ngày tới</h2>

      <section className="slot-grid" aria-label="Khung giờ 14 ngày tới">
        {days.map((d) => {
          const list = byDay.get(dayKey(d)) ?? [];
          return (
            <div key={dayKey(d)} className="slot-day">
              <b>{fmtDay(d)}</b>
              <div className="slots" style={{ gap: 6 }}>
                {list.length === 0 && <span className="small muted" style={{ paddingTop: 8 }}>Chưa có giờ</span>}
                {list.map((s) => s.booking ? (
                  <Link key={s.id} className="slot-chip busy" href={`/quan-ly/lich-hen/${s.booking.id}`} title={s.booking.name ?? ''}>{fmtTime(s.starts_at)} · {s.booking.status === 'holding' ? 'đang giữ' : (s.booking.name ?? 'có lịch')}</Link>
                ) : (
                  <span key={s.id} className="slot-chip">
                    {fmtTime(s.starts_at)}
                    {canEdit && (
                      <form action={removeSlot} style={{ display: 'contents' }}>
                        <input type="hidden" name="room_id" value={room.id} /><input type="hidden" name="slot_id" value={s.id} /><input type="hidden" name="back" value={path} />
                        <Submit className="" aria-label={`Gỡ giờ ${fmtTime(s.starts_at)}`} pending="…">×</Submit>
                      </form>
                    )}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </main>
  );
}

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireStaff } from '@/lib/auth/server';
import { getStaffRoom, listRoomSlots } from '@/lib/staff/queries';
import { allowed } from '@/lib/staff/scope';
import { dayChip, dayKey, fmtDay, fmtTime } from '@/lib/booking/time';
import { Submit } from '@/app/components/submit';
import { Flash, Head } from '../../../../_ui/bits';
import { addSlots, removeSlot } from '../../../actions';

export const metadata = { title: 'Lịch rảnh' };
export const dynamic = 'force-dynamic';

const TIMES = Array.from({ length: 21 }, (_, i) => { const m = 9 * 60 + i * 30; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; });
const DEFAULT_TIMES = new Set(['09:00', '10:30', '13:30', '15:00', '16:30', '18:00']);

/** QL-05: lịch rảnh theo phòng — thêm nhiều giờ cho nhiều ngày một lúc, gỡ giờ chưa có lịch. */
export default async function Availability({ params, searchParams }: { params: { id: string }; searchParams: { ok?: string; loi?: string } }) {
  const ctx = await requireStaff();
  const room = await getStaffRoom(ctx, params.id);
  if (!room) notFound();
  const now = new Date();
  const days = Array.from({ length: 14 }, (_, i) => new Date(now.getTime() + i * 86400_000));
  const slots = await listRoomSlots(room.id, now, new Date(now.getTime() + 15 * 86400_000));
  const byDay = new Map<string, typeof slots>();
  for (const s of slots) { const k = dayKey(s.starts_at); byDay.set(k, [...(byDay.get(k) ?? []), s]); }
  const canEdit = allowed(ctx, 'edit_availability', room.id);
  const path = `/quan-ly/phong/${room.id}/lich-ranh`;
  return (
    <main className="staff-body">
      <Head title="Lịch rảnh" back={`/quan-ly/phong/${room.id}`} />
      <p className="muted" style={{ margin: 0 }}>{room.name} · mỗi buổi xem 60 phút · khách đặt được giờ cách hiện tại 4 giờ – 7 ngày</p>
      <Flash {...searchParams} />

      {canEdit && (
        <details className="card" open={slots.length === 0}>
          <summary style={{ cursor: 'pointer', fontWeight: 700 }}>+ Thêm giờ rảnh</summary>
          <form action={addSlots} style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
            <input type="hidden" name="room_id" value={room.id} /><input type="hidden" name="back" value={path} />
            <b className="small">1. Chọn ngày</b>
            <div className="checks">
              {days.map((d, i) => { const c = dayChip(d); return (
                <label key={dayKey(d)}><input type="checkbox" name="days" value={dayKey(d)} defaultChecked={i > 0 && i <= 7} />{c.short} {c.num}</label>
              ); })}
            </div>
            <b className="small">2. Chọn giờ bắt đầu</b>
            <div className="checks">
              {TIMES.map((t) => <label key={t}><input type="checkbox" name="times" value={t} defaultChecked={DEFAULT_TIMES.has(t)} />{t}</label>)}
            </div>
            <label className="field" style={{ maxWidth: 220 }}>Hoặc giờ khác
              <input className="input" type="time" name="custom_time" min="09:00" max="19:00" step={300} />
            </label>
            <Submit>Thêm các giờ đã chọn</Submit>
            <span className="small muted">Giờ đã có sẵn sẽ được bỏ qua, không bị trùng.</span>
          </form>
        </details>
      )}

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

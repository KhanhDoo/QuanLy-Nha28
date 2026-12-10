import type { Metadata } from 'next';
import { TrackEvent } from '@/app/components/track-event';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireCustomer } from '@/lib/auth/customer';
import { getActiveBookingForRoom, getBookingForCustomer, getRoomBySlug, listSlots, roomBookable } from '@/lib/booking/queries';
import { redirect } from 'next/navigation';
import { CHANGE_CUTOFF_MS, fmtIsoDate } from '@/lib/booking/time';
import { bookableDays, dayChip, dayKey, fmtDay, fmtTime, localHour } from '@/lib/booking/time';
import { bookingErrorMessage } from '@/lib/booking/errors';
import { holdSlot, rescheduleBooking } from '@/app/khach-actions';
import { Icon } from '@/app/components/icons';
import { Submit } from '@/app/components/submit';

export const metadata: Metadata = { title: 'Chọn ngày & giờ' };
export const dynamic = 'force-dynamic';

export default async function PickTime({ params, searchParams }: { params: { slug: string }; searchParams: { ngay?: string; loi?: string; doi?: string } }) {
  const room = await getRoomBySlug(params.slug);
  if (!room) notFound();
  const here = `/p/${room.slug}/chon-gio${searchParams.doi ? `?doi=${searchParams.doi}` : ''}`;
  const customer = await requireCustomer(here);
  let resched = searchParams.doi ? await getBookingForCustomer(searchParams.doi, customer.id) : null;
  if (resched && resched.status !== 'confirmed') resched = null;
  if (!resched) {
    // Khách đã có lịch phòng này: không bắt đặt lại. Còn đổi được thì chuyển sang đổi giờ, không thì về chi tiết lịch.
    const mine = await getActiveBookingForRoom(customer.id, room.id);
    if (mine && mine.status !== 'holding') {
      const canChange = mine.status === 'confirmed' && mine.starts_at.getTime() - Date.now() >= CHANGE_CUTOFF_MS && mine.reschedule_count < 2;
      if (!canChange) redirect(`/lich-hen/${mine.id}`);
      resched = mine;
    }
  }
  if (!roomBookable(room)) notFound();

  const now = new Date();
  const heldUntil = room.status === 'dang_giu' ? room.held_until : null;
  const slots = await listSlots(room.id, customer.id, now, heldUntil);
  const days = bookableDays(now);
  const counts = new Map<string, number>();
  for (const s of slots) if (s.state !== 'held') counts.set(dayKey(s.starts_at), (counts.get(dayKey(s.starts_at)) ?? 0) + 1);
  const selected = searchParams.ngay && days.some((d) => dayKey(d) === searchParams.ngay)
    ? searchParams.ngay
    : (days.find((d) => counts.get(dayKey(d))) ? dayKey(days.find((d) => counts.get(dayKey(d)))!) : dayKey(days[0]));
  const daySlots = slots.filter((s) => dayKey(s.starts_at) === selected);
  const morning = daySlots.filter((s) => localHour(s.starts_at) < 12);
  const later = daySlots.filter((s) => localHour(s.starts_at) >= 12);
  const action = resched ? rescheduleBooking : holdSlot;
  const q = (d: string) => `?${resched ? `doi=${resched.id}&` : ''}ngay=${d}`;

  const Slot = ({ s }: { s: (typeof slots)[number] }) =>
    s.state === 'held' ? (
      <span className="slot held" aria-disabled="true">{fmtTime(s.starts_at)}<small>Đang có người chọn</small></span>
    ) : (
      <form action={action}>
        <input type="hidden" name="slug" value={room.slug} />
        <input type="hidden" name="slot_id" value={s.id} />
        <input type="hidden" name="ngay" value={selected} />
        {resched && <input type="hidden" name="booking_id" value={resched.id} />}
        <Submit className={`slot${s.state === 'mine' ? ' mine' : ''}`} pending={fmtTime(s.starts_at)}>{fmtTime(s.starts_at)}</Submit>
      </form>
    );

  return (
    <div className="shell">
      <TrackEvent name="slot_picker_viewed" props={{ room: room.slug, reschedule: !!resched }} />
      <div className="topbar">
        <Link className="round" href={resched ? `/lich-hen/${resched.id}` : `/p/${room.slug}`} aria-label="Quay lại"><Icon name="back" size={18} /></Link>
        <div className="topbar-title">{resched ? 'Đổi giờ xem' : 'Chọn ngày & giờ'}</div>
        <span style={{ width: 36 }} />
      </div>
      <main className="shell-body">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="ph" style={{ width: 56, height: 56, borderRadius: 12, flexShrink: 0, ...(room.photos[0] ? { backgroundImage: `url(${room.photos[0]})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}) }} />
          <div><b>{room.name}</b><div className="small muted">Buổi xem 60 phút · đặt trước ít nhất 4 giờ</div></div>
        </div>
        {resched && <p className="note" style={{ margin: 0 }}>Lịch hiện tại: <b>{fmtTime(resched.starts_at)}, {fmtDay(resched.starts_at)}</b>. Lịch cũ giữ nguyên tới khi giờ mới được chốt.</p>}
        {heldUntil && <p className="note" style={{ margin: 0, color: 'var(--warning)' }}>Phòng đang được giữ cho khách khác tới hết ngày <b>{fmtIsoDate(heldUntil)}</b>. Bạn có thể chọn giờ xem từ ngày hôm sau.</p>}
        {searchParams.loi && <p className="error" role="alert">{bookingErrorMessage(searchParams.loi)}</p>}
        {(() => {
          const first = slots.find((x) => x.state === 'free');
          if (!first || resched) return null;
          return (
            <form action={action} className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12 }}>
              <input type="hidden" name="slug" value={room.slug} />
              <input type="hidden" name="slot_id" value={first.id} />
              <input type="hidden" name="ngay" value={dayKey(first.starts_at)} />
              <Icon name="bolt" size={22} />
              <div style={{ flex: 1 }}><b>Giờ sớm nhất còn trống</b><div className="small muted">{fmtTime(first.starts_at)} · {fmtDay(first.starts_at)}</div></div>
              <Submit className="btn btn-primary btn-sm" pending="Đang giữ…">Chọn</Submit>
            </form>
          );
        })()}
        <nav className="days" aria-label="Chọn ngày">
          {days.map((d) => {
            const k = dayKey(d); const c = dayChip(d); const n = counts.get(k) ?? 0;
            return (
              <Link key={k} href={q(k)} className={`day${n ? '' : ' empty'}`} aria-current={k === selected ? 'date' : undefined} aria-label={`${fmtDay(d)}, ${n} giờ trống`}>
                <span>{c.short}</span><b>{c.num}</b>
              </Link>
            );
          })}
        </nav>
        <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 className="h2">Giờ trống · {fmtDay(new Date(`${selected}T05:00:00Z`))}</h2>
          {daySlots.length === 0 && <p className="muted" style={{ margin: 0 }}>Ngày này chưa có giờ trống. Chọn ngày khác hoặc nhắn quản lý.</p>}
          {morning.length > 0 && <><span className="small muted">Buổi sáng</span><div className="slots">{morning.map((s) => <Slot key={s.id} s={s} />)}</div></>}
          {later.length > 0 && <><span className="small muted">Buổi chiều – tối</span><div className="slots">{later.map((s) => <Slot key={s.id} s={s} />)}</div></>}
          <span className="small muted">{resched ? 'Bấm vào giờ mới để đổi lịch ngay.' : 'Chọn giờ là giờ đó được giữ cho bạn 15 phút.'}</span>
        </section>
      </main>
    </div>
  );
}

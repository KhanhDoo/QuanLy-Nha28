import type { Metadata } from 'next';
import { TrackEvent } from '@/app/components/track-event';
import { notFound, redirect } from 'next/navigation';
import { optionalCustomer, requireCustomer } from '@/lib/auth/customer';
import { getActiveBookingForRoom, getBookingForCustomer, getRoomBySlug, listSlots, roomBookable } from '@/lib/booking/queries';
import { CHANGE_CUTOFF_MS, bookableDays, dayKey, dayTile, fmtDay, fmtIsoDate, fmtTime, localHour } from '@/lib/booking/time';
import { bookingErrorMessage } from '@/lib/booking/errors';
import { holdSlot, rescheduleBooking } from '@/app/khach-actions';
import { Submit } from '@/app/components/submit';
import { BkTop, RoomMini } from '@/app/components/room-mini';
import { getBuilding } from '@/lib/building';
import { zaloLink } from '@/lib/building-shared';
import { countByDay, DayStrip } from '../day-strip';
import { nearbySlots } from '@/lib/booking/nearby';
import { cleanDay, cleanSlotId } from '@/lib/booking/pick-return';
import { LoginStartTracker } from './login-start';

export const metadata: Metadata = { title: 'Chọn giờ xem phòng' };
export const dynamic = 'force-dynamic';

export default async function PickTime({ params, searchParams }: { params: { slug: string }; searchParams: { ngay?: string; loi?: string; doi?: string; gio?: string } }) {
  const room = await getRoomBySlug(params.slug);
  if (!room) notFound();
  const here = `/p/${room.slug}/chon-gio${searchParams.doi ? `?doi=${searchParams.doi}` : ''}`;
  // Xem và chọn giờ không cần đăng nhập (v1.0, US-DATLICH-01). Chỉ đổi lịch (?doi=) mới bắt đăng nhập;
  // giữ giờ thì server action holdSlot bắt đăng nhập rồi đưa khách về đúng giờ đã chọn (?gio=).
  const customer = searchParams.doi ? await requireCustomer(here) : await optionalCustomer();
  let resched = customer && searchParams.doi ? await getBookingForCustomer(searchParams.doi, customer.id) : null;
  if (resched && resched.status !== 'confirmed') resched = null;
  if (customer && !resched) {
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
  const [slots, { building }] = await Promise.all([listSlots(room.id, customer?.id ?? null, now, heldUntil), getBuilding()]);
  const days = bookableDays(now);
  const counts = countByDay(slots);
  const firstOpen = days.find((d) => counts.get(dayKey(d)));
  // Giờ khách đã chọn trước khi đăng nhập (AC-DATLICH-01.3). Không còn trống thì báo như SLOT_TAKEN (AC-DATLICH-01.4).
  const gio = resched ? null : cleanSlotId(searchParams.gio);
  const picked = gio ? slots.find((s) => s.id === gio && s.state !== 'held') ?? null : null;
  const loi = searchParams.loi ?? (gio && !picked ? 'SLOT_TAKEN' : undefined);
  const ngay = picked ? dayKey(picked.starts_at) : cleanDay(searchParams.ngay);
  const selected = ngay && days.some((d) => dayKey(d) === ngay)
    ? ngay
    : dayKey(firstOpen ?? days[0]);
  const daySlots = slots.filter((s) => dayKey(s.starts_at) === selected);
  const groups = ([['Sáng', 0, 12], ['Chiều', 12, 18], ['Tối', 18, 24]] as const)
    .map(([t, a, b]) => [t, daySlots.filter((s) => localHour(s.starts_at) >= a && localHour(s.starts_at) < b)] as const)
    .filter(([, list]) => list.length > 0);
  const near = loi === 'SLOT_TAKEN' ? nearbySlots(slots, ngay ?? '') : [];
  const action = resched ? rescheduleBooking : holdSlot;
  const q = (d: string) => `?${resched ? `doi=${resched.id}&` : ''}ngay=${d}`;
  const zalo = zaloLink(building.zalo_url ?? '');

  const HoldFields = ({ s }: { s: (typeof slots)[number] }) => (
    <>
      <input type="hidden" name="slug" value={room.slug} />
      <input type="hidden" name="slot_id" value={s.id} />
      <input type="hidden" name="ngay" value={dayKey(s.starts_at)} />
      {resched && <input type="hidden" name="booking_id" value={resched.id} />}
    </>
  );

  const Slot = ({ s, withDay }: { s: (typeof slots)[number]; withDay?: boolean }) =>
    s.state === 'held' ? (
      <button type="button" className="bk-slot" disabled>{fmtTime(s.starts_at)}<br /><small>Đang giữ</small></button>
    ) : (
      <form action={action} data-hold={customer ? undefined : ''}>
        <HoldFields s={s} />
        <Submit className="bk-slot" aria-pressed={s.state === 'mine'} pending={fmtTime(s.starts_at)}>{fmtTime(s.starts_at)}{withDay && <><br /><small>{dayTile(s.starts_at).wd}, {dayTile(s.starts_at).dm}</small></>}</Submit>
      </form>
    );

  return (
    <div className="bk">
      <TrackEvent name="slot_picker_viewed" props={{ room: room.slug, reschedule: !!resched, logged_in: !!customer }} />
      {!customer && <LoginStartTracker room={room.slug} />}
      <BkTop back={resched ? `/lich-hen/${resched.id}` : `/p/${room.slug}`} />
      <main className="bk-main plain bk-wrap">
        <div className="bk-narrow">
          <RoomMini name={room.name} cover={room.photos[0] ?? null} price={room.price_vnd} />
          <h1 className="bk-h1" style={{ margin: '24px 0 4px' }}>{resched ? 'Đổi sang giờ nào?' : 'Bạn muốn xem phòng lúc nào?'}</h1>
          <p className="muted small" style={{ margin: '0 0 16px' }}>Mỗi buổi xem 60 phút · Giờ Việt Nam</p>
          {resched && <div className="bk-note" style={{ marginBottom: 16 }}>Lịch hiện tại: <b>{fmtTime(resched.starts_at)}, {fmtDay(resched.starts_at)}</b>. Lịch cũ giữ nguyên tới khi giờ mới được chốt.</div>}
          {heldUntil && <div className="bk-note" style={{ marginBottom: 16, color: 'var(--warning)' }}>Phòng đang được giữ cho khách khác tới hết ngày <b>{fmtIsoDate(heldUntil)}</b>. Bạn có thể chọn giờ xem từ ngày hôm sau.</div>}
          {picked && !loi && (
            <form action={action} data-hold={customer ? undefined : ''} className="bk-note" style={{ marginBottom: 16 }}>
              <HoldFields s={picked} />
              <p style={{ margin: '0 0 12px' }}>Giờ bạn đã chọn: <b>{fmtTime(picked.starts_at)}, {fmtDay(picked.starts_at)}</b></p>
              <Submit className="bk-btn bk-btn-1 full" autoFocus pending="Đang giữ giờ…">Giữ giờ này 15 phút</Submit>
            </form>
          )}
          {loi && (
            <div className="bk-alert" role="alert">
              <h3 className="bk-h3">{loi === 'SLOT_TAKEN' ? 'Giờ này vừa có người chọn' : 'Chưa giữ được giờ này'}</h3>
              <p style={{ margin: 0 }}>{bookingErrorMessage(loi)}</p>
              {near.length > 0 && (
                <>
                  <p className="small" style={{ margin: '12px 0 8px', fontWeight: 600 }}>Giờ trống gần nhất</p>
                  <div className="bk-slots">{near.map((s) => <Slot key={s.id} s={s} withDay />)}</div>
                </>
              )}
            </div>
          )}
          {firstOpen ? (
            <>
              <DayStrip now={now} counts={counts} selected={selected} href={q} />
              {groups.length === 0 && <p className="muted" style={{ margin: '16px 0 0' }}>Ngày này không còn giờ trống. Chọn ngày khác nhé.</p>}
              {groups.map(([t, list]) => (
                <div key={t}>
                  <h3 className="bk-period">{t}</h3>
                  <div className="bk-slots">{list.map((s) => <Slot key={s.id} s={s} />)}</div>
                </div>
              ))}
              <p className="small muted" style={{ margin: '20px 0 0' }}>{resched ? 'Bấm vào giờ mới để đổi lịch ngay.' : customer ? 'Bấm vào giờ là giờ đó được giữ cho bạn 15 phút để điền thông tin.' : 'Bấm vào giờ, đăng nhập (để lấy số điện thoại liên hệ) là giờ đó được giữ cho bạn 15 phút.'}</p>
            </>
          ) : (
            <>
              <p className="muted" style={{ margin: '0 0 16px' }}>Tuần này chưa mở giờ xem.</p>
              {zalo && <a className="bk-btn bk-btn-2 full" href={zalo} target="_blank" rel="noreferrer">Nhắn quản lý để hẹn giờ khác</a>}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

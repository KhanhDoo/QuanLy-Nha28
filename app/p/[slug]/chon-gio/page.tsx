import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { TrackEvent } from '@/app/components/track-event';
import { ScrollTop } from '@/app/components/scroll-top';
import { MessageLink, RoomMini, TopBar } from '@/app/components/khach-ui';
import { SlotForm, SlotPicker } from '@/app/components/slot-picker';
import { Submit } from '@/app/components/submit';
import { requireCustomer } from '@/lib/auth/customer';
import { getBuilding } from '@/lib/building';
import { bookingErrorMessage } from '@/lib/booking/errors';
import { getActiveBookingForRoom, getBookingForCustomer, getRoomBySlug, listSlots, roomBookable } from '@/lib/booking/queries';
import { CHANGE_CUTOFF_MS, dayKey, fmtDay, fmtIsoDate, fmtTime } from '@/lib/booking/time';
import { nearby, pickerDays, promoActive, soonest } from '@/lib/viewing';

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
  const days = pickerDays(slots, now);
  const open = soonest(days) !== null;
  const near = searchParams.loi === 'SLOT_TAKEN' ? nearby(slots, searchParams.ngay ?? '') : [];

  return (
    <div className="k k-plain">
      <TrackEvent name="slot_picker_viewed" props={{ room: room.slug, reschedule: !!resched }} />
      <ScrollTop on={searchParams.loi} />
      <TopBar back={resched ? `/lich-hen/${resched.id}` : `/p/${room.slug}`} />
      <main className="k-wrap"><div className="k-narrow">
        <RoomMini name={room.name} cover={room.photos[0]} price={room.price_vnd} promo={promoActive(now)} />
        <h1 style={{ margin: '24px 0 4px' }}>{resched ? 'Bạn muốn đổi sang giờ nào?' : 'Bạn muốn xem phòng lúc nào?'}</h1>
        <p className="muted small" style={{ marginBottom: 16 }}>Mỗi buổi xem 60 phút · Giờ Việt Nam</p>
        {resched && <p className="k-note" style={{ marginBottom: 16 }}>Lịch hiện tại: <b>{fmtTime(resched.starts_at)}, {fmtDay(resched.starts_at)}</b>. Lịch cũ giữ nguyên tới khi giờ mới được chốt.</p>}
        {heldUntil && <p className="k-note k-warn" style={{ marginBottom: 16 }}>Phòng đang được giữ cho khách khác tới hết ngày <b>{fmtIsoDate(heldUntil)}</b>. Bạn có thể chọn giờ xem từ ngày hôm sau.</p>}
        {searchParams.loi && (
          <div className="k-alert" role="alert">
            <h3>{bookingErrorMessage(searchParams.loi)}</h3>
            {near.length > 0 && (
              <>
                <p>Một vài giờ gần đó còn trống:</p>
                <div className="k-slots">
                  {near.map((s) => (
                    <SlotForm key={s.id} slug={room.slug} slotId={s.id} day={dayKey(s.starts_at)} bookingId={resched?.id}>
                      <Submit className="" pending="Đang giữ…">{fmtTime(s.starts_at)}<small>{fmtDay(s.starts_at).replace(/\/\d{4}$/, '')}</small></Submit>
                    </SlotForm>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
        {open ? (
          <>
            <SlotPicker slug={room.slug} days={days} mode="full" initialDay={searchParams.ngay} bookingId={resched?.id} />
            <p className="muted small" style={{ marginTop: 16 }}>{resched ? 'Bấm vào giờ mới để đổi lịch ngay.' : 'Giờ bạn chọn được giữ trong 15 phút để bạn điền thông tin. Đặt trước ít nhất 4 giờ.'}</p>
          </>
        ) : (
          <>
            <p className="muted" style={{ marginBottom: 16 }}>Tuần này chưa mở giờ xem.</p>
            <MessageLink zalo={(await getBuilding().catch(() => null))?.building.zalo_url ?? null} slug={room.slug} className="btn k-block">Nhắn quản lý để hẹn giờ khác</MessageLink>
          </>
        )}
      </div></main>
    </div>
  );
}

import { googleCalendarUrl, placeUrl, type MapPlace } from '@/lib/booking/links';
import { Icon } from './icons';

/** Thêm vào Google Lịch & chỉ đường — như Calendly / Airbnb sau khi đặt. */
export function BookingExtras({ room, start, end, place }: { id: string; room: string; start: Date; end: Date; place: MapPlace }) {
  const address = place.address;
  const map = placeUrl(place);
  const g = googleCalendarUrl({ title: `Xem ${room} · Nhà 28`, start, end, location: address, details: `Lịch xem phòng ${room}.` });
  return (
    <div style={{ display: 'grid', gridTemplateColumns: map ? '1fr 1fr' : '1fr', gap: 8 }}>
      <a className="btn btn-sm" style={{ width: '100%' }} href={g} target="_blank" rel="noreferrer"><Icon name="cal" size={16} />Google Lịch</a>
      {map && <a className="btn btn-sm" style={{ width: '100%' }} href={map} target="_blank" rel="noreferrer"><Icon name="pin" size={16} />Chỉ đường</a>}
    </div>
  );
}

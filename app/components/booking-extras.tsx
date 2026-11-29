import { googleCalendarUrl, mapsUrl } from '@/lib/booking/links';
import { Icon } from './icons';

/** Thêm vào lịch & chỉ đường — như Calendly / Airbnb sau khi đặt. */
export function BookingExtras({ id, room, start, end, address }: { id: string; room: string; start: Date; end: Date; address: string | null }) {
  const g = googleCalendarUrl({ title: `Xem ${room} · Nhà 28`, start, end, location: address, details: `Lịch xem phòng ${room}.` });
  return (
    <div style={{ display: 'grid', gridTemplateColumns: address ? '1fr 1fr 1fr' : '1fr 1fr', gap: 8 }}>
      <a className="btn btn-sm" style={{ width: '100%' }} href={g} target="_blank" rel="noreferrer"><Icon name="cal" size={16} />Google Lịch</a>
      <a className="btn btn-sm" style={{ width: '100%' }} href={`/lich-hen/${id}/lich.ics`}><Icon name="cal" size={16} />Lịch máy</a>
      {address && <a className="btn btn-sm" style={{ width: '100%' }} href={mapsUrl(address)} target="_blank" rel="noreferrer"><Icon name="pin" size={16} />Chỉ đường</a>}
    </div>
  );
}

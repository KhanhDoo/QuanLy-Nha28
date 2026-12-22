import { directionsUrl, type MapPlace } from '@/lib/booking/links';
import { Icon } from './icons';

/** Dòng địa chỉ bấm được để chỉ đường (hành động phụ, không phải nút lớn). */
export function AddressLink({ place, muted = true }: { place: MapPlace; muted?: boolean }) {
  if (!place.address && !directionsUrl(place)) return null;
  const map = directionsUrl(place);
  const body = <><Icon name="pin" size={18} /><span style={{ flex: 1 }}>{place.address ?? 'Xem vị trí'}</span>{map && <span className="u small" style={{ color: 'var(--ink)', fontWeight: 600, whiteSpace: 'nowrap' }}>Chỉ đường</span>}</>;
  const style = { display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none', color: muted ? 'var(--ink-muted)' : 'var(--ink)' } as const;
  return map ? <a href={map} target="_blank" rel="noreferrer" style={style}>{body}</a> : <span style={style}>{body}</span>;
}

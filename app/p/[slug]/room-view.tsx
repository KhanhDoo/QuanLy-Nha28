import 'server-only';
import Link from 'next/link';
import { TrackEvent } from '@/app/components/track-event';
import { roomBookable, type BookingView, type Room, type SlotView } from '@/lib/booking/queries';
import type { Building } from '@/lib/building';
import { HeartButton } from '@/app/components/heart-button';
import { dayKey, dayTile, fmtDay, fmtTime, fmtIsoDate, formatVnd } from '@/lib/booking/time';
import { Icon } from '@/app/components/icons';
import { ShareButton } from '@/app/components/share-button';
import { placeEmbed, placeUrl } from '@/lib/booking/links';
import { amenityList, zaloLink } from '@/lib/building-shared';
import { amenityIcon, NO_PETS, OCCUPANCY, PROMO, promoActive, UPCOMING, upcomingActive } from '@/lib/house';
import { Price } from '@/app/components/price';
import { AmenityMore, CostEstimate, Gallery, MoreText } from './room-client';
import { countByDay, DayStrip } from './day-strip';

const nextLabel = (s: SlotView, now: Date) => `${dayKey(s.starts_at) === dayKey(now) ? 'Hôm nay' : dayTile(s.starts_at).wd}, ${fmtTime(s.starts_at)}`;

/** Giao diện trang phòng (dữ liệu do page.tsx nạp). */
export function RoomView({ room, building, slots, mine, saved, now }: { room: Room; building: Building; slots: SlotView[]; mine: BookingView | null; saved: boolean; now: Date }) {
  const counts = countByDay(slots);
  const next = slots.find((s) => s.state === 'free');
  const pick = `/p/${room.slug}/chon-gio`;
  const mineHref = mine ? (mine.status === 'holding' ? `/dat-lich/${mine.id}` : `/lich-hen/${mine.id}`) : null;
  const zalo = zaloLink(building.zalo_url ?? '');
  const promo = promoActive(now) && room.price_vnd != null;

  // Tiện ích: của phòng (chủ nhà nhập) + của tòa nhà + đang hoàn thiện.
  const roomAmen = room.amenities.map((a) => ({ icon: amenityIcon(a), label: a }));
  const houseAmen = amenityList(building.amenities).map((a) => ({ icon: a.icon, label: a.label }));
  const upcoming = upcomingActive(now) ? UPCOMING.items.filter((u) => !houseAmen.some((h) => h.icon === u.icon)) : [];
  const allAmen = [...roomAmen, ...houseAmen];
  const SHOWN = 10;
  const AmenItem = ({ a }: { a: { icon: string; label: string } }) => <li><Icon name={a.icon} size={24} /><span>{a.label}</span></li>;
  const UpcomingItem = ({ a }: { a: { icon: string; label: string } }) => <li><Icon name={a.icon} size={24} /><div>{a.label}<p className="small" style={{ margin: 0, color: 'var(--warning)' }}>Đang hoàn thiện · dự kiến {UPCOMING.eta}</p></div></li>;

  const highlights: [string, string, string][] = [
    ...(room.amenities.some((a) => /ban công/i.test(a)) ? [['sun', 'Ban công và cửa kính lớn', 'Mở cửa là có gió và nắng, có chỗ đặt cây.'] as [string, string, string]] : []),
    ...(room.amenities.some((a) => /bếp/i.test(a)) ? [['stove', 'Có bếp nấu ăn', 'Bếp từ, bồn rửa, tủ lạnh — tự nấu tiết kiệm hơn.'] as [string, string, string]] : []),
    ['calcheck', 'Tự chọn giờ xem', 'Chốt lịch ngay trên web, không phải nhắn chờ. Mỗi buổi xem 60 phút.'],
  ];
  const summary = [room.area_m2 ? `${room.area_m2} m²` : null, OCCUPANCY.label].filter(Boolean).join(' · ');
  const costs: [string, string][] = [
    ['Tiền phòng', formatVnd(room.price_vnd)],
    ['Điện', room.electricity_vnd_kwh != null ? `${formatVnd(room.electricity_vnd_kwh)}/số` : '—'],
    ['Nước', room.water_vnd_person != null ? `${formatVnd(room.water_vnd_person)}/người` : '—'],
    ['Dịch vụ', room.service_fee_vnd != null ? `${formatVnd(room.service_fee_vnd)}/phòng` : '—'],
    // Internet và gửi xe chỉ hiện khi chủ nhà có nhập (để trống = không hiện mục này).
    ...(room.internet_vnd != null ? [['Internet', `${formatVnd(room.internet_vnd)}/tháng`] as [string, string]] : []),
    ...(room.parking_vnd != null ? [['Gửi xe máy', `${formatVnd(room.parking_vnd)}/xe`] as [string, string]] : []),
    ...(room.deposit_months != null && room.price_vnd != null ? [[`Cọc ${room.deposit_months} tháng, đóng một lần`, formatVnd(room.price_vnd * room.deposit_months)] as [string, string]] : []),
  ];
  const canEstimate = room.price_vnd != null && room.electricity_vnd_kwh != null && room.water_vnd_person != null;
  const safety = [houseAmen.some((a) => a.icon === 'cctv') && 'Camera 24/7 ở khu vực chung', houseAmen.some((a) => a.icon === 'fire') && 'hệ thống PCCC'].filter(Boolean).join(', ');

  const Picker = ({ where }: { where: 'page' | 'card' }) => mine ? (
    <>
      <p style={{ margin: '0 0 12px' }}>{mine.status === 'holding' ? 'Bạn đang giữ giờ' : 'Bạn đã có lịch lúc'} {fmtTime(mine.starts_at)}, {fmtDay(mine.starts_at)}.</p>
      <Link className={`bk-btn ${where === 'card' ? 'bk-btn-1' : 'bk-btn-2'} full`} href={mineHref!}>{mine.status === 'holding' ? 'Hoàn tất đặt lịch' : 'Xem lịch của bạn'}</Link>
    </>
  ) : next ? (
    <>
      <DayStrip now={now} counts={counts} href={(d) => `${pick}?ngay=${d}`} />
      <p className="small muted" style={{ margin: '4px 0 0' }}>Giờ trống gần nhất: <b style={{ color: 'var(--ink)' }}>{nextLabel(next, now)}</b></p>
      {where === 'card' && <Link className="bk-btn bk-btn-1 full" style={{ marginTop: 16 }} href={pick}>Chọn giờ xem</Link>}
    </>
  ) : (
    <>
      <p className="muted" style={{ margin: '0 0 16px' }}>Tuần này chưa mở giờ xem.</p>
      {zalo && <a className={`bk-btn ${where === 'card' ? 'bk-btn-1' : 'bk-btn-2'} full`} href={zalo} target="_blank" rel="noreferrer">Nhắn quản lý để hẹn giờ khác</a>}
    </>
  );

  return (
    <div className="bk">
      <TrackEvent name="room_viewed" props={{ room: room.slug, price: room.price_vnd }} meta={{ name: 'ViewContent' }} />
      <header className="bk-top">
        <Link href="/" className="bk-brand">Nhà 28</Link>
        <span style={{ flex: 1 }} />
        <ShareButton title={room.name} className="bk-icon-btn" />
        <HeartButton slug={room.slug} initial={saved} />
      </header>
      <main className="bk-main">
        <Gallery photos={room.photos} name={room.name} />
        <div className="bk-wrap bk-two">
          <div>
            {mine && (
              <Link href={mineHref!} className="bk-mine">
                <Icon name={mine.status === 'holding' ? 'clock' : 'check'} size={24} />
                <div style={{ flex: 1 }}>
                  <b>{mine.status === 'holding' ? 'Bạn đang giữ một giờ xem' : mine.status === 'room_held' ? 'Lịch của bạn đang tạm hoãn (phòng đang được giữ)' : mine.needs_owner_approval ? 'Bạn đã đặt lịch (chờ chủ nhà xác nhận)' : 'Bạn đã có lịch xem phòng này'}</b>
                  <div className="small muted">{fmtTime(mine.starts_at)} · {fmtDay(mine.starts_at)}{mine.status === 'holding' ? ' · bấm để hoàn tất đặt lịch' : ' · bấm để xem, đổi hoặc huỷ'}</div>
                </div>
              </Link>
            )}
            <section className="bk-sec first">
              <h1 className="bk-h1">{room.name}</h1>
              <p className="bk-sum">{summary}</p>
              {room.status === 'dang_giu' && room.held_until
                ? <span className="bk-pill warn">Đang được giữ tới {fmtIsoDate(room.held_until)}</span>
                : <span className="bk-pill ok">Còn trống, vào ở ngay</span>}
            </section>

            <section className="bk-sec">
              <h2 className="sr">Điểm nổi bật</h2>
              <ul className="bk-points">
                {highlights.map(([i, t, m]) => <li key={t}><Icon name={i} size={24} /><div><h3 className="bk-h3">{t}</h3><p className="small muted">{m}</p></div></li>)}
              </ul>
              {promo && (
                <div className="bk-promo">
                  <h3 className="bk-h3">Giảm {formatVnd(PROMO.off_vnd)} mỗi tháng trong {PROMO.months} tháng đầu</h3>
                  <p className="small muted">Dành cho khách đặt cọc trước {PROMO.untilLabel}.</p>
                </div>
              )}
            </section>

            {room.description && (
              <section className="bk-sec">
                <h2 className="bk-h2">Về căn phòng</h2>
                <MoreText text={room.description} />
              </section>
            )}

            {(allAmen.length > 0 || upcoming.length > 0) && (
              <section className="bk-sec">
                <h2 className="bk-h2">Phòng có gì</h2>
                <ul className="bk-amen">
                  {allAmen.slice(0, SHOWN).map((a) => <AmenItem key={a.label} a={a} />)}
                  {upcoming.map((a) => <UpcomingItem key={a.label} a={a} />)}
                </ul>
                {allAmen.length > SHOWN && (
                  <AmenityMore count={allAmen.length + upcoming.length}>
                    {roomAmen.length > 0 && <><h3 className="bk-h3">Trong phòng</h3><ul className="bk-amen">{roomAmen.map((a) => <AmenItem key={a.label} a={a} />)}</ul></>}
                    {houseAmen.length > 0 && <><h3 className="bk-h3">Tòa nhà</h3><ul className="bk-amen">{houseAmen.map((a) => <AmenItem key={a.label} a={a} />)}</ul></>}
                    {upcoming.length > 0 && <><h3 className="bk-h3">Đang hoàn thiện, dự kiến {UPCOMING.eta}</h3><ul className="bk-amen">{upcoming.map((a) => <AmenItem key={a.label} a={a} />)}</ul></>}
                    {NO_PETS && <><h3 className="bk-h3">Không có</h3><ul className="bk-amen"><li><Icon name="nopet" size={24} /><span>Không nuôi thú cưng</span></li></ul></>}
                  </AmenityMore>
                )}
              </section>
            )}

            <section className="bk-sec">
              <h2 className="bk-h2">Chi phí hằng tháng</h2>
              <table className="bk-table"><tbody>
                {costs.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td className="num">{v}</td></tr>)}
              </tbody></table>
              {canEstimate && (
                <CostEstimate rent={room.price_vnd!} service={room.service_fee_vnd ?? 0} waterPerPerson={room.water_vnd_person!} kwhPrice={room.electricity_vnd_kwh!} promo={promo} />
              )}
            </section>

            {roomBookable(room) && (
              <section className="bk-sec bk-inpage" id="gio">
                <h2 className="bk-h2">Chọn giờ xem phòng</h2>
                <Picker where="page" />
              </section>
            )}

            <section className="bk-sec">
              <h2 className="bk-h2">Điều cần biết</h2>
              <div className="bk-know">
                <div><h3 className="bk-h3">Nội quy</h3><p className="muted">{OCCUPANCY.label}.{NO_PETS ? ' Không nuôi thú cưng.' : ''}</p></div>
                {safety && <div><h3 className="bk-h3">An toàn</h3><p className="muted">{safety[0].toUpperCase() + safety.slice(1)}.</p></div>}
                <div><h3 className="bk-h3">Đổi, huỷ lịch xem</h3><p className="muted">Miễn phí trước giờ xem 2 tiếng. Tối đa 2 lần đổi.</p></div>
              </div>
            </section>

            {(room.address || placeEmbed(room)) && (
              <section className="bk-sec">
                <h2 className="bk-h2">Vị trí</h2>
                {room.address && <p style={{ margin: 0 }}>{room.address}</p>}
                {building.nearby.length > 0 && <p className="muted" style={{ margin: '4px 0 0' }}>Gần {building.nearby.slice(0, 3).map((n) => n.name).join(', ')}.</p>}
                {placeEmbed(room) && (
                  <iframe title={`Bản đồ ${room.name}`} src={placeEmbed(room)!} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="bk-map" />
                )}
                {placeUrl(room) && <a className="bk-btn bk-btn-2" style={{ marginTop: 12 }} href={placeUrl(room)!} target="_blank" rel="noreferrer">Chỉ đường bằng Google Maps</a>}
              </section>
            )}
          </div>

          <aside className="bk-card" aria-label="Đặt lịch xem phòng">
            <p className="bk-card-price"><Price price={room.price_vnd} /></p>
            <p className="small muted" style={{ margin: '0 0 16px' }}>{promo ? `mỗi tháng trong ${PROMO.months} tháng đầu, nếu cọc trước ${PROMO.untilLabel}` : 'mỗi tháng'}</p>
            {roomBookable(room) || mine ? <Picker where="card" /> : null}
            <p className="small muted" style={{ margin: '12px 0 0' }}>Xem phòng miễn phí, chưa cần đặt cọc.</p>
          </aside>
        </div>
      </main>

      <div className="bk-bar">
        <div style={{ minWidth: 0 }}>
          <p className="bk-bar-price"><Price price={room.price_vnd} /></p>
          <p className="small muted" style={{ margin: 0 }}>
            {mine ? `Đã có lịch ${fmtTime(mine.starts_at)}, ${dayTile(mine.starts_at).wd}` : next ? `Giờ trống gần nhất: ${nextLabel(next, now)}` : 'Chưa mở giờ xem tuần này'}
          </p>
        </div>
        {mine
          ? <Link className="bk-btn bk-btn-1" href={mineHref!}>{mine.status === 'holding' ? 'Hoàn tất đặt lịch' : 'Xem lịch'}</Link>
          : next ? <Link className="bk-btn bk-btn-1" href={pick}>Chọn giờ xem</Link>
          : zalo ? <a className="bk-btn bk-btn-1" href={zalo} target="_blank" rel="noreferrer">Nhắn quản lý</a>
          : <Link className="bk-btn bk-btn-1" href={pick}>Chọn giờ xem</Link>}
      </div>
    </div>
  );
}

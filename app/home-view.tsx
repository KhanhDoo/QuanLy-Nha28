import Link from 'next/link';
import type { Building, BuildingPhoto, HomeRoom } from '@/lib/building';
import { amenityList, bentoShapes } from '@/lib/building-shared';
import { formatVnd } from '@/lib/booking/time';
import { directionsUrl, placeEmbed } from '@/lib/booking/links';
import { heroPhotos, roomTypes, splitAbout } from '@/lib/home';
import { NO_PETS, OCCUPANCY, PROMO, promoActive, promoPrice, UPCOMING, upcomingActive } from '@/lib/house';
import { Icon } from '@/app/components/icons';
import { Price } from '@/app/components/price';
import { ShareButton } from '@/app/components/share-button';

/**
 * Giao diện trang chủ tòa nhà (không đọc dữ liệu) — trang `/` truyền dữ liệu vào.
 * Thứ tự theo câu hỏi của khách: đây là đâu, giá từ bao nhiêu → phòng nào hợp → nhà trông thế nào → có gì → ở đâu.
 */
export function HomeView({ building, photos, rooms }: { building: Building; photos: BuildingPhoto[]; rooms: HomeRoom[] }) {
  const now = new Date();
  const promo = promoActive(now);
  const { cover, side, spaces } = heroPhotos(photos);
  const shapes = bentoShapes(spaces.length);
  const { intro, points } = splitAbout(building.description, now);
  const amenities = amenityList(building.amenities);
  const upcoming = upcomingActive(now) ? UPCOMING.items.filter((u) => !amenities.some((a) => a.icon === u.icon)) : [];
  const hasMap = building.map_lat != null && building.map_lng != null;
  const directions = directionsUrl(building);
  const free = rooms.filter((r) => r.tone === 'ok');
  const prices = (free.length ? free : rooms).flatMap((r) => (r.price_vnd ? [promoPrice(r.price_vnd, now) ?? r.price_vnd] : []));
  const from = prices.length ? Math.min(...prices) : null;
  const types = roomTypes(rooms);
  const roomsTitle = types.length > 1 ? 'Chọn loại phòng' : 'Phòng';

  return (
    <div className="bk hm">
      <header className="bk-top">
        <Link href="/" className="bk-brand">{building.name}</Link>
        <nav className="hm-nav" aria-label="Các mục trong trang">
          {rooms.length > 0 && <a href="#phong">Phòng</a>}
          {spaces.length > 0 && <a href="#khong-gian">Không gian</a>}
          {hasMap && <a href="#vi-tri">Vị trí</a>}
        </nav>
        <ShareButton title={building.name} label="Chia sẻ trang" className="bk-icon-btn hm-tap" />
      </header>

      <main>
        <section className="hm-hero">
          <div className="hm-photos">
            <img src={cover.url} alt={cover.label ?? `Tòa nhà ${building.name}`} fetchPriority="high" />
            {side.map((p) => <img key={p.url} src={p.url} alt={p.label ?? ''} />)}
          </div>
          <div className="hm-lead">
            <h1>{building.name}</h1>
            {building.area_label && <p className="hm-area"><Icon name="pin" size={18} />{building.area_label}</p>}
            {intro && <p className="hm-intro">{intro}</p>}
            {from != null && (
              <p className="hm-from">Từ <b className="num">{formatVnd(from)}</b>/tháng{promo && <span className="small muted">Giá {PROMO.months} tháng đầu, cọc trước {PROMO.untilLabel}</span>}</p>
            )}
            {rooms.length > 0 && <a className="bk-btn bk-btn-1" href="#phong">{free.length ? `Xem ${free.length} phòng trống` : 'Xem phòng'}</a>}
            {rooms.length > 0 && <p className="small muted hm-calm">Xem phòng miễn phí, chưa cần đặt cọc.</p>}
          </div>
        </section>

        {rooms.length > 0 && (
          <section className="hm-sec" id="phong">
            <h2 className="bk-h2">{roomsTitle}</h2>
            {promo && <p className="hm-promo"><b>Giảm {formatVnd(PROMO.off_vnd)} mỗi tháng trong {PROMO.months} tháng đầu</b> cho khách đặt cọc trước {PROMO.untilLabel}.</p>}
            <div className="hm-types">
              {types.map((t) => {
                const main = t.rooms.find((r) => r.clickable);
                const pic = t.cover ? <img src={t.cover} alt={t.name} loading="lazy" /> : <div className="hm-noimg"><Icon name="image" size={28} /></div>;
                return (
                  <article key={t.key} className="hm-type">
                    {/* Ảnh bấm được cho tiện tay; trình đọc màn hình dùng các nút phòng bên cạnh. */}
                    {main ? <Link className="hm-timg" href={`/p/${main.slug}`} tabIndex={-1} aria-hidden>{pic}</Link> : <div className="hm-timg">{pic}</div>}
                    <div>
                      <h3>{t.name}</h3>
                      <p className="muted">{t.about}</p>
                      {t.from != null && <p className="hm-price">{t.varied && 'Từ '}<Price price={t.from} /><span aria-hidden>/tháng</span></p>}
                      {t.notes.map((n) => <p key={n.name} className="small muted">{n.name}{n.extra ? ` có ${n.extra}` : ''}: <span className="num">{formatVnd(promoPrice(n.price, now) ?? n.price)}</span></p>)}
                      <p className={`hm-state${t.free ? '' : ' is-wait'}`}>{t.free ? `Còn ${t.free} phòng, chọn để xem` : 'Tạm hết phòng trống'}</p>
                      <ul className="hm-chips">
                        {t.rooms.map((r) => {
                          const text = <>{r.name}{r.tone === 'wait' && <small>{r.label}</small>}</>;
                          return <li key={r.slug}>{r.clickable ? <Link href={`/p/${r.slug}`}>{text}</Link> : <span>{text}</span>}</li>;
                        })}
                      </ul>
                    </div>
                  </article>
                );
              })}
            </div>
            <p className="small muted hm-rule">Giá mỗi tháng, chưa gồm điện, nước, dịch vụ. {OCCUPANCY.label} mỗi phòng.{NO_PETS ? ' Không nuôi thú cưng.' : ''}</p>
          </section>
        )}

        {spaces.length > 0 && (
          <section className="hm-sec" id="khong-gian">
            <h2 className="bk-h2">Không gian</h2>
            <div className="hm-bento">
              {spaces.map((p, i) => (
                <figure key={p.id} className={shapes[i]}>
                  <img src={p.url} alt={p.label ?? ''} loading="lazy" />
                  {p.label && <figcaption>{p.label}</figcaption>}
                </figure>
              ))}
            </div>
          </section>
        )}

        {(amenities.length > 0 || upcoming.length > 0 || points.length > 0) && (
          <section className="hm-sec hm-split">
            <div>
              <h2 className="bk-h2">Tòa nhà có gì</h2>
              {points.length > 0 && <ul className="hm-points muted">{points.map((p) => <li key={p}>{p}</li>)}</ul>}
            </div>
            <ul className="hm-amen">
              {amenities.map((a) => <li key={a.key}><Icon name={a.icon} size={24} /><span>{a.label}</span></li>)}
              {upcoming.map((a) => <li key={a.label}><Icon name={a.icon} size={24} /><span>{a.label}<small>Đang hoàn thiện, dự kiến {UPCOMING.eta}</small></span></li>)}
            </ul>
          </section>
        )}

        {hasMap && (
          <section className="hm-sec hm-split" id="vi-tri">
            <div>
              <h2 className="bk-h2">Vị trí</h2>
              {building.address && <p>{building.address}</p>}
            </div>
            {/* Xem bản đồ trước, cần đi mới bấm chỉ đường. Bản đồ nhúng Google Maps, không cần khoá API. */}
            <div className="hm-where">
              <iframe className="hm-map" title={`Bản đồ ${building.name}`} src={placeEmbed({ ...building, address: building.address })!.replace('z=17', 'z=16')} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              {directions && <a className="bk-btn bk-btn-2" href={directions} target="_blank" rel="noopener noreferrer"><Icon name="pin" size={20} />Chỉ đường đến {building.name}</a>}
            </div>
            {building.nearby.length > 0 && (
              <div>
                <h3 className="bk-h3">Gần đây</h3>
                <ul className="hm-near">
                  {building.nearby.map((n, i) => <li key={i}><span>{n.name}</span>{n.note && <span className="muted">{n.note}</span>}</li>)}
                </ul>
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="hm-foot">
        <div><b>{building.name}</b>{building.address && <p className="small muted">{building.address}</p>}<Link href="/chinh-sach-bao-mat" className="small muted hm-legal">Chính sách bảo mật</Link></div>
        {building.zalo_url && <a className="bk-btn bk-btn-2" href={building.zalo_url} target="_blank" rel="noopener noreferrer">Nhắn Zalo cho quản lý</a>}
      </footer>
    </div>
  );
}

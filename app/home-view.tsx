import Link from 'next/link';
import type { Building, BuildingPhoto, HomeRoom } from '@/lib/building';
import { amenityList, bentoShapes } from '@/lib/building-shared';
import { placeEmbed, placeUrl } from '@/lib/booking/links';
import { Icon } from '@/app/components/icons';
import { ShareButton } from '@/app/components/share-button';

/** Giao diện trang chủ tòa nhà (không đọc dữ liệu) — trang `/` truyền dữ liệu vào. */
export function HomeView({ building, photos, rooms }: { building: Building; photos: BuildingPhoto[]; rooms: HomeRoom[] }) {
  const cover = photos[0]?.url ?? rooms.find((r) => r.cover)?.cover ?? null;
  const spaces = photos.slice(1);
  const shapes = bentoShapes(spaces.length);
  const amenities = amenityList(building.amenities);
  const hasMap = building.map_lat != null && building.map_lng != null;
  const directions = placeUrl(building);
  const [first, ...rest] = building.name.split(' ');

  return (
    <div className="home">
      <header className="home-hero">
        {cover ? <img src={cover} alt="" fetchPriority="high" /> : <div className="home-hero-empty" />}
        <div className="home-top">
          <span className="home-mark">{building.name.toUpperCase()}</span>
          <ShareButton title={building.name} label="Chia sẻ trang" className="home-share" />
        </div>
        <div className="home-hb">
          <h1>{rest.length ? <>{first}<br />{rest.join(' ')}</> : building.name}</h1>
          {building.area_label && <p>{building.area_label}</p>}
          {rooms.length > 0 && <a className="home-cta" href="#phong">Xem phòng <Icon name="arrow" size={18} /></a>}
        </div>
      </header>

      {building.description && (
        <section className="home-sec">
          <p className="home-about">{building.description}</p>
        </section>
      )}

      {spaces.length > 0 && (
        <section className="home-sec">
          <h2 className="home-lab">Không gian</h2>
          <div className="home-bento">
            {spaces.map((p, i) => (
              <figure key={p.id} className={`home-ph ${shapes[i]}`}>
                <img src={p.url} alt={p.label ?? ''} loading="lazy" />
                {p.label && <figcaption>{p.label}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}

      {amenities.length > 0 && (
        <section className="home-sec">
          <h2 className="home-lab">Tiện ích</h2>
          <ul className="home-am">
            {amenities.map((a) => <li key={a.key}><Icon name={a.icon} size={26} />{a.label}</li>)}
          </ul>
        </section>
      )}

      {rooms.length > 0 && (
        <section className="home-sec" id="phong">
          <h2 className="home-lab">Phòng</h2>
          <div className="home-rooms">
            {rooms.map((r) => {
              const body = (
                <>
                  <div className="home-rim">
                    {r.cover ? <img src={r.cover} alt="" loading="lazy" /> : <div className="home-noimg"><Icon name="image" size={28} /></div>}
                    <span className={`home-st ${r.tone}`}><i />{r.label}</span>
                  </div>
                  <div className="home-rn">{r.name}{r.clickable && <Icon name="arrow" size={20} />}</div>
                </>
              );
              return r.clickable
                ? <Link key={r.slug} className="home-room" href={`/p/${r.slug}`}>{body}</Link>
                : <div key={r.slug} className="home-room off">{body}</div>;
            })}
          </div>
        </section>
      )}

      {hasMap && (
        <section className="home-sec">
          <h2 className="home-lab">Vị trí</h2>
          <a className="home-map" href={directions ?? undefined} target="_blank" rel="noopener noreferrer" aria-label={`Chỉ đường đến ${building.name} trên Google Maps`}>
            {/* Bản đồ nhúng Google Maps (cùng cách trang phòng, không cần khoá API). Chỉ để xem: bấm vào mở Google Maps. */}
            <iframe className="home-mapframe" title={`Bản đồ ${building.name}`} src={placeEmbed({ ...building, address: building.address })!.replace('z=17', 'z=16')} loading="lazy" tabIndex={-1} aria-hidden referrerPolicy="no-referrer-when-downgrade" />
            <div className="home-pin" aria-hidden><b>{building.name.replace(/^\D+/, '') || building.name.slice(0, 2)}</b><i /></div>
            <span className="home-dir">Chỉ đường</span>
          </a>
          {building.nearby.length > 0 && (
            <ul className="home-near">
              {building.nearby.map((n, i) => <li key={i}><span>{n.name}</span>{n.note && <span>{n.note}</span>}</li>)}
            </ul>
          )}
        </section>
      )}

      <footer className="home-foot">
        <div><b>{building.name}</b>{building.address && <p>{building.address}</p>}<p><Link href="/chinh-sach-bao-mat" className="home-legal">Chính sách bảo mật</Link></p></div>
        {building.zalo_url && <a className="home-zalo" href={building.zalo_url} target="_blank" rel="noopener noreferrer">Zalo</a>}
      </footer>
    </div>
  );
}

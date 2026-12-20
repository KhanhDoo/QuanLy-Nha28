import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { TrackEvent } from '@/app/components/track-event';
import { HeartButton } from '@/app/components/heart-button';
import { ShareButton } from '@/app/components/share-button';
import { Icon } from '@/app/components/icons';
import { MessageLink, Price, TopBar } from '@/app/components/khach-ui';
import { PhotoStrip } from '@/app/components/photo-strip';
import { CostEstimate } from '@/app/components/cost-estimate';
import { SlotPicker } from '@/app/components/slot-picker';
import { Sheet } from '@/app/components/sheet';
import { optionalCustomer } from '@/lib/auth/customer';
import { getBuilding } from '@/lib/building';
import { amenityList } from '@/lib/building-shared';
import { placeEmbed, placeUrl } from '@/lib/booking/links';
import { getActiveBookingForRoom, getRoomBySlug, isFavorite, listSlots, roomBookable } from '@/lib/booking/queries';
import { fmtDay, fmtIsoDate, fmtTime, formatVnd } from '@/lib/booking/time';
import { amenityIcon, cleanDescription, highlights, HOUSE, money, pickerDays, PROMO, promoActive, promoDeadline, roomTitle, soonest } from '@/lib/viewing';

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const r = await getRoomBySlug(params.slug);
  if (!r) return { title: 'Không tìm thấy phòng' };
  // Ảnh + mô tả khi gửi đường dẫn qua Messenger, Zalo, Facebook, Telegram (Open Graph).
  const price = r.price_vnd ? `${formatVnd(r.price_vnd)}/tháng` : null;
  const title = [r.name, price, r.area_m2 ? `${r.area_m2} m²` : null].filter(Boolean).join(' · ');
  const summary = (r.description ?? '').replace(/\s+/g, ' ').trim();
  const description = [r.address, summary.length > 150 ? `${summary.slice(0, 150).replace(/\s\S*$/, '')}…` : summary, 'Bấm để xem ảnh và đặt lịch xem phòng.']
    .filter(Boolean).join(' · ');
  // Ảnh 1200×630 do trang tự tạo từ ảnh bìa (Messenger cần kích thước cố định); đổi ảnh bìa → ?v= đổi theo.
  const cover = r.photos[0];
  const image = cover ? `/p/${r.slug}/anh-chia-se?v=${encodeURIComponent(cover.split('/').pop()!.replace(/\.\w+$/, ''))}` : null;
  const url = `/p/${r.slug}`;
  return {
    title: r.name,
    description,
    alternates: { canonical: url },
    openGraph: { type: 'website', siteName: 'Nhà 28', locale: 'vi_VN', url, title, description, ...(image ? { images: [{ url: image, width: 1200, height: 630, type: 'image/png', alt: r.name }] } : {}) },
    twitter: { card: image ? 'summary_large_image' : 'summary', title, description, ...(image ? { images: [image] } : {}) },
  };
}

const fee = (n: number | null, unit: string) => (n == null ? '—' : n === 0 ? 'Miễn phí' : `${money(n)}/${unit}`);

export default async function RoomPage({ params }: { params: { slug: string } }) {
  const room = await getRoomBySlug(params.slug);
  if (!room) notFound();
  const customer = await optionalCustomer();
  const now = new Date();
  const heldUntil = room.status === 'dang_giu' ? room.held_until : null;
  const bookable = roomBookable(room);
  const [mine, saved, slots, building] = await Promise.all([
    customer ? getActiveBookingForRoom(customer.id, room.id) : null,
    customer ? isFavorite(customer.id, room.id) : false,
    bookable ? listSlots(room.id, customer?.id ?? null, now, heldUntil) : [],
    getBuilding().then((b) => b.building, () => null),
  ]);
  const zalo = building?.zalo_url ?? null;
  if (!bookable && !mine) {
    return (
      <div className="k k-plain">
        <TopBar />
        <main className="k-wrap"><div className="k-narrow" style={{ display: 'grid', gap: 16, paddingTop: 32 }}>
          <h1>{room.name} hiện không nhận lịch xem</h1>
          <p className="muted">Phòng đã cho thuê hoặc tạm ngừng nhận lịch. Nhắn quản lý nếu bạn muốn xem phòng khác.</p>
          <MessageLink zalo={zalo} slug={room.slug} />
          <Link className="btn k-ghost" href="/">Xem phòng khác</Link>
        </div></main>
      </div>
    );
  }

  const promo = promoActive(now) && room.price_vnd != null;
  const days = pickerDays(slots, now);
  const next = soonest(days);
  const description = cleanDescription(room.description);
  const myHref = mine && (mine.status === 'holding' ? `/dat-lich/${mine.id}` : `/lich-hen/${mine.id}`);
  const myTime = mine && `${fmtTime(mine.starts_at)}, ${fmtDay(mine.starts_at)}`;
  const deposit = room.price_vnd != null && room.deposit_months != null ? room.price_vnd * room.deposit_months : null;

  // Thang máy, vân tay chưa làm xong nên tách riêng, không xếp chung với tiện ích đã có.
  const unfinished = HOUSE.unfinished;
  const shared = amenityList(building?.amenities ?? []).filter((a) => !unfinished.some((u) => u.key === a.key));
  const inRoom = room.amenities.map((a) => ({ icon: amenityIcon(a), label: a }));
  const ready = [...inRoom, ...shared.map((a) => ({ icon: a.icon, label: `${a.label} (tòa nhà)` }))];
  const list = (items: { icon: string; label: string }[]) => items.map((a) => <li key={a.label}><Icon name={a.icon} size={24} /><span>{a.label}</span></li>);

  const costs: [string, string][] = [
    ['Tiền phòng', fee(room.price_vnd, 'tháng')],
    ['Điện', fee(room.electricity_vnd_kwh, 'số')],
    ['Nước', fee(room.water_vnd_person, 'người')],
    ['Dịch vụ', fee(room.service_fee_vnd, 'phòng')],
    // Internet và gửi xe chỉ hiện khi chủ nhà có nhập (để trống = không hiện mục này).
    ...(room.internet_vnd != null ? [['Internet', fee(room.internet_vnd, 'tháng')] as [string, string]] : []),
    ...(room.parking_vnd != null ? [['Gửi xe máy', fee(room.parking_vnd, 'xe')] as [string, string]] : []),
    ...(deposit ? [[`Cọc ${room.deposit_months} tháng, đóng một lần`, money(deposit)] as [string, string]] : []),
  ];
  const canEstimate = [room.price_vnd, room.electricity_vnd_kwh, room.water_vnd_person, room.service_fee_vnd].every((n) => n != null);

  const picker = (mode: 'inline' | 'card') => {
    if (mine) {
      return (
        <>
          <p style={{ marginBottom: 12 }}>{mine.status === 'holding' ? 'Bạn đang giữ giờ' : 'Bạn đã có lịch lúc'} {myTime}.</p>
          <Link className={`btn k-block${mode === 'card' ? ' btn-primary' : ''}`} href={myHref!}>{mine.status === 'holding' ? 'Hoàn tất đặt lịch' : 'Xem lịch của bạn'}</Link>
        </>
      );
    }
    if (!next) {
      return (
        <>
          <p className="muted" style={{ marginBottom: 16 }}>Tuần này chưa mở giờ xem.</p>
          <MessageLink zalo={zalo} slug={room.slug} className="btn k-block">Nhắn quản lý để hẹn giờ khác</MessageLink>
        </>
      );
    }
    return <SlotPicker slug={room.slug} days={days} mode={mode} />;
  };

  return (
    <div className="k">
      <TrackEvent name="room_viewed" props={{ room: room.slug, price: room.price_vnd }} meta={{ name: 'ViewContent' }} />
      <TopBar>
        <ShareButton title={room.name} />
        <HeartButton slug={room.slug} initial={saved} />
      </TopBar>
      <main>
        <PhotoStrip name={room.name} photos={room.photos} />
        <div className="k-wrap k-cols">
          <div style={{ minWidth: 0 }}>
            <section className="k-first">
              <h1>{roomTitle(room)}</h1>
              <p className="k-facts">{[room.area_m2 ? `${room.area_m2} m²` : null, HOUSE.capacity].filter(Boolean).join(' · ')}</p>
              {room.status === 'trong' && <span className="k-pill k-ok">Còn trống, vào ở ngay</span>}
              {heldUntil && <span className="k-pill k-warn">Phòng đang được giữ tới {fmtIsoDate(heldUntil)}</span>}
              {mine && (
                <Link href={myHref!} className="k-mine">
                  <Icon name={mine.status === 'holding' ? 'clock' : 'check'} size={24} />
                  <span>
                    <b>{mine.status === 'holding' ? 'Bạn đang giữ một giờ xem' : mine.status === 'room_held' ? 'Lịch của bạn đang tạm hoãn (phòng đang được giữ)' : mine.needs_owner_approval ? 'Bạn đã đặt lịch (chờ chủ nhà xác nhận)' : 'Bạn đã có lịch xem phòng này'}</b>
                    <br /><span className="small muted">{myTime}{mine.status === 'holding' ? ' · bấm để hoàn tất đặt lịch' : ' · bấm để xem, đổi hoặc huỷ'}</span>
                  </span>
                </Link>
              )}
            </section>

            <section>
              <h2 className="k-sr">Điểm nổi bật</h2>
              <ul className="k-points">
                {highlights(room).map((p) => <li key={p.title}><Icon name={p.icon} size={24} /><div><h3>{p.title}</h3><p className="muted small">{p.text}</p></div></li>)}
              </ul>
              {promo && (
                <div className="k-note">
                  <h3>Giảm {money(PROMO.discount)} mỗi tháng trong {PROMO.months} tháng đầu</h3>
                  <p className="small muted">Dành cho khách đặt cọc trước {promoDeadline()}.</p>
                </div>
              )}
            </section>

            {description && (
              <section>
                <h2>Về căn phòng</h2>
                <p className="k-desc k-clamp">{description}</p>
                <Sheet title="Về căn phòng" label="Hiện thêm" className="btn k-ghost">
                  <p className="k-desc">{description}</p>
                  {building?.description && <><h3 className="k-sub">Tòa nhà</h3><p className="k-desc">{building.description}</p></>}
                </Sheet>
              </section>
            )}

            <section>
              <h2>Phòng có gì</h2>
              <ul className="k-amen">
                {list(ready.slice(0, 10))}
                {unfinished.map((u) => <li key={u.key}><Icon name={u.icon} size={24} /><div>{u.label}<p className="small k-warn">Đang hoàn thiện · {HOUSE.unfinishedNote}</p></div></li>)}
              </ul>
              <div style={{ marginTop: 16 }}>
                <Sheet title="Tất cả tiện ích" label={`Hiện tất cả ${ready.length + unfinished.length} tiện ích`}>
                  {inRoom.length > 0 && <><h3 className="k-sub">Trong phòng</h3><ul className="k-amen">{list(inRoom)}</ul></>}
                  {shared.length > 0 && <><h3 className="k-sub">Tòa nhà</h3><ul className="k-amen">{list(shared)}</ul></>}
                  <h3 className="k-sub">Đang hoàn thiện, {HOUSE.unfinishedNote}</h3>
                  <ul className="k-amen">{list(unfinished)}</ul>
                  <h3 className="k-sub">Không có</h3>
                  <p>{HOUSE.pets}.</p>
                </Sheet>
              </div>
            </section>

            <section>
              <h2>Chi phí hằng tháng</h2>
              <table className="k-cost"><tbody>{costs.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table>
              {canEstimate && <CostEstimate promo={promo} fees={{ price: room.price_vnd!, deposit: deposit ?? 0, kwh: room.electricity_vnd_kwh!, water: room.water_vnd_person!, service: room.service_fee_vnd!, internet: room.internet_vnd ?? 0 }} />}
            </section>

            <section className="k-inline">
              <h2>Chọn giờ xem phòng</h2>
              {picker('inline')}
            </section>

            <section>
              <h2>Điều cần biết</h2>
              <div className="k-know">
                <div><h3>Nội quy</h3><p className="muted">{HOUSE.capacity}. {HOUSE.pets}.</p></div>
                <div><h3>An toàn</h3><p className="muted">{HOUSE.safety}</p></div>
                <div><h3>Đổi, huỷ lịch xem</h3><p className="muted">{HOUSE.changes}</p></div>
              </div>
            </section>

            {(room.address || placeEmbed(room)) && (
              <section>
                <h2>Vị trí</h2>
                {room.address && <p>{room.address}</p>}
                {!!building?.nearby.length && <p className="muted">Gần {building.nearby.map((n) => (n.note ? `${n.name} (${n.note})` : n.name)).join(', ')}.</p>}
                {placeEmbed(room) && <iframe className="k-map" title={`Bản đồ ${room.name}`} src={placeEmbed(room)!} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}
                {placeUrl(room) && <a className="btn" href={placeUrl(room)!} target="_blank" rel="noreferrer">Chỉ đường</a>}
              </section>
            )}
          </div>

          <aside className="k-aside" aria-label="Đặt lịch xem phòng">
            <p className="k-price" style={{ font: 'var(--text-h2)' }}><Price vnd={room.price_vnd} promo={promo} /></p>
            <p className="small muted" style={{ marginBottom: 16 }}>{promo ? `mỗi tháng trong ${PROMO.months} tháng đầu, nếu cọc trước ${promoDeadline()}` : room.deposit_months != null && `Cọc ${room.deposit_months} tháng`}</p>
            {picker('card')}
            <p className="small muted" style={{ marginTop: 12 }}>Xem phòng miễn phí, chưa cần đặt cọc.</p>
          </aside>
        </div>
      </main>
      <div className="k-bar">
        <div>
          <p className="k-price"><Price vnd={room.price_vnd} promo={promo} /></p>
          <p className="muted">{mine ? `${mine.status === 'holding' ? 'Đang giữ giờ' : 'Đã có lịch'} ${myTime}` : next ? `Giờ trống gần nhất: ${next}` : 'Chưa mở giờ xem tuần này'}</p>
        </div>
        {mine
          ? <Link className="btn btn-primary" href={myHref!}>{mine.status === 'holding' ? 'Hoàn tất' : 'Xem lịch'}</Link>
          : next
            ? <Link className="btn btn-primary" href={`/p/${room.slug}/chon-gio`}>Chọn giờ xem</Link>
            : <MessageLink zalo={zalo} slug={room.slug} className="btn btn-primary" />}
      </div>
    </div>
  );
}

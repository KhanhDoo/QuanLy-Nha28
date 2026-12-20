import '@/app/khach.css';
import Link from 'next/link';
import { money, PROMO } from '@/lib/viewing';
import { Icon } from './icons';

/** Đầu trang phía khách: nút quay lại (nếu có), tên nhà, và nút phụ bên phải. */
export function TopBar({ back, children }: { back?: string; children?: React.ReactNode }) {
  return (
    <header className="k-top">
      {back && <Link className="k-back" href={back} aria-label="Quay lại"><Icon name="back" size={24} /></Link>}
      <Link href="/">Nhà 28</Link>
      {children}
    </header>
  );
}

/** Giá mỗi tháng; còn ưu đãi thì hiện giá giảm và gạch giá gốc. */
export function Price({ vnd, promo }: { vnd: number | null; promo: boolean }) {
  if (vnd == null) return <>Liên hệ để biết giá</>;
  if (!promo) return <><span className="k-num">{money(vnd)}</span> <span style={{ fontWeight: 400 }}>/ tháng</span></>;
  return <><span className="k-num">{money(vnd - PROMO.discount)}</span> <s className="k-num"><span className="k-sr">giá gốc </span>{money(vnd)}</s><span className="k-sr"> mỗi tháng</span></>;
}

export function RoomMini({ name, cover, price, promo }: { name: string; cover: string | null | undefined; price: number | null; promo: boolean }) {
  return (
    <div className="k-room">
      <div>{cover && <img src={cover} alt="" />}</div>
      <div><h3>{name}</h3><p className="small k-price"><Price vnd={price} promo={promo} /></p></div>
    </div>
  );
}

/** Nhắn quản lý: ưu tiên Zalo của tòa nhà, chưa nhập Zalo thì dùng khung nhắn tin trên web. */
export function MessageLink({ zalo, slug, className = 'btn', children = 'Nhắn quản lý' }: { zalo: string | null; slug: string; className?: string; children?: React.ReactNode }) {
  return zalo
    ? <a className={className} href={zalo} target="_blank" rel="noreferrer">{children}</a>
    : <Link className={className} href={`/p/${slug}/nhan-tin`}>{children}</Link>;
}

/** Khung chờ khi tải trang. `photo`: trang phòng có ảnh lớn ở đầu. */
export function KhachLoading({ photo }: { photo?: boolean }) {
  const bars = (
    <>
      <div className="skel" style={{ height: 32, width: '70%', marginBottom: 12 }} />
      <div className="skel" style={{ height: 20, width: '85%', marginBottom: 32 }} />
      <div className="skel" style={{ height: 160 }} />
    </>
  );
  return (
    <div className="k k-plain" aria-busy="true" aria-label="Đang tải">
      <div className="k-top" />
      {photo && <div className="k-photos"><div className="skel k-skel-photo" /></div>}
      <div className="k-wrap" style={{ paddingTop: 24 }}>{photo ? bars : <div className="k-narrow">{bars}</div>}</div>
    </div>
  );
}

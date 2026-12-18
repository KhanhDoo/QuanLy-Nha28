import Link from 'next/link';
import { Price } from './price';

/** Thẻ phòng nhỏ (ảnh + tên + giá) ở đầu các bước đặt lịch. */
export function RoomMini({ name, cover, price }: { name: string; cover: string | null; price: number | null }) {
  return (
    <div className="bk-mini">
      <div className="bk-mini-img">{cover ? <img src={cover} alt="" /> : <div className="ph" style={{ height: '100%' }} />}</div>
      <div style={{ minWidth: 0 }}><h3 className="bk-h3">{name}</h3><p className="small" style={{ margin: 0 }}><Price price={price} /></p></div>
    </div>
  );
}

/** Thanh đầu trang: nút quay lại + "Nhà 28". */
export function BkTop({ back, children }: { back?: string; children?: React.ReactNode }) {
  return (
    <header className="bk-top">
      {back && <Link className="bk-back" href={back} aria-label="Quay lại"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></Link>}
      <Link href="/" className="bk-brand">Nhà 28</Link>
      {children}
    </header>
  );
}

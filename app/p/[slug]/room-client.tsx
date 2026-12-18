'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/app/components/icons';
import { formatVnd } from '@/lib/booking/time';
import { monthlyEstimate, PROMO } from '@/lib/house';

/** Bảng dưới đáy màn hình (điện thoại) / hộp giữa màn hình (máy tính). */
function Sheet({ title, open, onClose, children }: { title: string; open: boolean; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className="bk-sheet" aria-label={title} onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="bk-sheet-head">
        <h2 className="bk-h2">{title}</h2>
        <button type="button" className="bk-icon-btn" aria-label="Đóng" onClick={onClose}><Icon name="close" size={22} /></button>
      </div>
      <div className="bk-sheet-body">{children}</div>
    </dialog>
  );
}

/** Ảnh phòng: vuốt ngang trên điện thoại, lưới 5 ảnh trên máy tính; nút "Xem N ảnh" mở toàn bộ. */
export function Gallery({ photos, name }: { photos: string[]; name: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(1);
  const [open, setOpen] = useState(false);
  if (!photos.length) return <div className="bk-gallery"><div className="bk-track"><div className="ph">Ảnh phòng</div></div></div>;
  return (
    <div className="bk-gallery">
      <div className="bk-track" ref={track} tabIndex={0} role="group" aria-label={`Ảnh ${name}`}
        onScroll={(e) => { const t = e.currentTarget; setAt(Math.round(t.scrollLeft / t.clientWidth) + 1); }}>
        {photos.map((u, i) => (
          <div key={u}><img src={u} alt={`Ảnh ${name} ${i + 1}`} loading={i ? 'lazy' : 'eager'} fetchPriority={i ? 'auto' : 'high'} /></div>
        ))}
      </div>
      {photos.length > 1 && <span className="bk-count" aria-hidden="true">{at} / {photos.length}</span>}
      {photos.length > 1 && <button type="button" className="bk-all" onClick={() => setOpen(true)}>Xem {photos.length} ảnh</button>}
      <Sheet title={`Ảnh ${name}`} open={open} onClose={() => setOpen(false)}>
        {photos.map((u, i) => <img key={u} className="bk-sheet-img" src={u} alt={`Ảnh ${name} ${i + 1}`} loading="lazy" />)}
      </Sheet>
    </div>
  );
}

/** Đoạn mô tả dài: hiện 6 dòng đầu, bấm "Hiện thêm" để mở hết. */
export function MoreText({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const long = text.split('\n').length > 6 || text.length > 320;
  return (
    <>
      <p className={`bk-desc${open || !long ? '' : ' clamp'}`}>{text}</p>
      {long && <button type="button" className="bk-link" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Thu gọn' : 'Hiện thêm'}</button>}
    </>
  );
}

/** Ước tính tiền hằng tháng theo số người và mức dùng điện (đã trừ ưu đãi nếu còn). */
export function CostEstimate({ rent, service, waterPerPerson, kwhPrice, promo }: { rent: number; service: number; waterPerPerson: number; kwhPrice: number; promo: boolean }) {
  const [people, setPeople] = useState(2);
  const [kwh, setKwh] = useState(200);
  const base = monthlyEstimate({ rent, service, waterPerPerson, kwhPrice, people, kwh });
  const off = promo ? PROMO.off_vnd : 0;
  const rows: [string, number][] = promo
    ? [[`Tháng đầu, gồm cọc ${formatVnd(rent)}`, base - off + rent], [`Tháng 2 và ${PROMO.months}`, base - off], [`Từ tháng ${PROMO.months + 1}`, base]]
    : [[`Tháng đầu, gồm cọc ${formatVnd(rent)}`, base + rent], ['Các tháng sau', base]];
  return (
    <div className="bk-estimate">
      <h3 className="bk-h3" style={{ marginBottom: 12 }}>Ước tính cho bạn</h3>
      <fieldset className="bk-fs">
        <legend className="small">Số người ở</legend>
        <div className="bk-seg">
          {[1, 2, 3].map((n) => (
            <label key={n}><input type="radio" name="people" checked={people === n} onChange={() => setPeople(n)} /><span>{n === 3 ? '3 (có 1 bé)' : n}</span></label>
          ))}
        </div>
      </fieldset>
      <fieldset className="bk-fs">
        <legend className="small">Mức dùng điện</legend>
        <div className="bk-seg">
          {([[100, 'Ít'], [200, 'Vừa'], [300, 'Nhiều']] as const).map(([v, t]) => (
            <label key={v}><input type="radio" name="kwh" checked={kwh === v} onChange={() => setKwh(v)} /><span>{t}<br />~{v} số</span></label>
          ))}
        </div>
      </fieldset>
      <div aria-live="polite">
        {rows.map(([k, v]) => <div className="bk-kq" key={k}><span>{k}</span><strong>{formatVnd(v)}</strong></div>)}
      </div>
      <p className="small muted" style={{ margin: '8px 0 0' }}>Ước tính{promo ? ', đã tính ưu đãi' : ''}. Tiền điện theo đồng hồ thực tế.</p>
    </div>
  );
}

/** Danh sách tiện ích: hiện vài mục đầu, phần còn lại mở trong bảng. */
export function AmenityMore({ count, children }: { count: number; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="bk-btn bk-btn-2" style={{ marginTop: 16 }} onClick={() => setOpen(true)}>Hiện tất cả {count} tiện ích</button>
      <Sheet title="Tất cả tiện ích" open={open} onClose={() => setOpen(false)}>{children}</Sheet>
    </>
  );
}

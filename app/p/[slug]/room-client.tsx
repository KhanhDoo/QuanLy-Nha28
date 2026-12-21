'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/app/components/icons';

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

export function AmenityMore({ count, children }: { count: number; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="bk-btn bk-btn-2" style={{ marginTop: 16 }} onClick={() => setOpen(true)}>Hiện tất cả {count} tiện ích</button>
      <Sheet title="Tất cả tiện ích" open={open} onClose={() => setOpen(false)}>{children}</Sheet>
    </>
  );
}

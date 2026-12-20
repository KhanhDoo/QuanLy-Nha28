'use client';

import { useState } from 'react';
import { Sheet } from './sheet';

/** Ảnh phòng: vuốt ngang trên điện thoại, lưới 5 ô trên máy tính, xem đủ ảnh trong bảng trượt. */
export function PhotoStrip({ name, photos }: { name: string; photos: string[] }) {
  const [at, setAt] = useState(1);
  if (!photos.length) return <div className="k-noimg">Chưa có ảnh phòng</div>;
  return (
    <div className="k-photos">
      <div className={`k-strip${photos.length < 5 ? ' k-few' : ''}`} tabIndex={0} role="group" aria-label={`Ảnh ${name}, vuốt để xem thêm`}
        onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth) + 1)}>
        {photos.map((u, i) => (
          <div key={u}><img src={u} alt={`Ảnh ${name} ${i + 1}`} loading={i ? 'lazy' : 'eager'} fetchPriority={i ? 'auto' : 'high'} /></div>
        ))}
      </div>
      <Sheet title={`Ảnh ${name}`} label={`Xem ${photos.length} ảnh`} className="btn k-all">
        {photos.map((u, i) => <figure key={u}><img src={u} alt={`Ảnh ${name} ${i + 1}`} loading="lazy" /></figure>)}
      </Sheet>
      <span className="k-count k-num" aria-hidden="true">{at} / {photos.length}</span>
    </div>
  );
}

'use client';

import { useId, useRef } from 'react';

/** Nút mở bảng trượt (điện thoại) hoặc hộp giữa màn (máy tính). <dialog> tự lo Esc, giữ focus và trả focus về nút. */
export function Sheet({ title, label, className = 'btn', children }: { title: string; label: string; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  return (
    <>
      <button type="button" className={className} onClick={() => { ref.current?.showModal(); if (ref.current) ref.current.scrollTop = 0; }}>{label}</button>
      <dialog ref={ref} className="k-sheet" aria-labelledby={id} onClick={(e) => { if (e.target === e.currentTarget) ref.current?.close(); }}>
        <div className="k-sheet-head">
          <h2 id={id}>{title}</h2>
          <button type="button" className="k-close" aria-label="Đóng" onClick={() => ref.current?.close()}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <div className="k-sheet-body">{children}</div>
      </dialog>
    </>
  );
}

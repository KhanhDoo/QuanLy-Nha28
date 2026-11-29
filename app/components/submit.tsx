'use client';

import { useFormStatus } from 'react-dom';

/** Nút gửi biểu mẫu: hiện vòng xoay và khoá nút khi đang xử lý, tránh bấm hai lần. */
export function Submit({ children, pending, className = 'btn btn-primary', confirm, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { pending?: string; confirm?: string }) {
  const s = useFormStatus();
  return (
    <button
      type="submit"
      className={className}
      disabled={s.pending || rest.disabled}
      aria-busy={s.pending}
      onClick={confirm ? (e) => { if (!window.confirm(confirm)) e.preventDefault(); } : undefined}
      {...rest}
    >
      {s.pending ? <><span className="spin" aria-hidden />{pending ?? 'Đang xử lý…'}</> : children}
    </button>
  );
}

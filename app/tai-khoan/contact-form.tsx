'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { saveContact, type FormState } from '@/app/khach-actions';

function Submit() {
  const { pending } = useFormStatus();
  return <button className="btn btn-primary" type="submit" disabled={pending}>{pending ? 'Đang lưu…' : 'Tiếp tục'}</button>;
}

export function ContactForm({ next, name, phone, phoneLocked }: { next: string; name: string; phone: string; phoneLocked?: boolean }) {
  const [rawState, action] = useFormState<FormState, FormData>(saveContact, {});
  const state = rawState ?? {}; // sau redirect cùng trang, Next.js trả undefined
  return (
    <form action={action} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <input type="hidden" name="next" value={next} />
      <label className="field" htmlFor="full_name">Họ và tên
        <input id="full_name" name="full_name" className="input" defaultValue={name} autoComplete="name" required />
      </label>
      <label className="field" htmlFor="phone">Số điện thoại liên hệ
        <span className="small muted" style={{ fontWeight: 400 }}>Quản lý gọi nhắc bạn 1 giờ trước giờ xem</span>
        <input id="phone" name="phone" className="input" type="tel" inputMode="tel" defaultValue={phone} autoComplete="tel" placeholder="0912345678" required readOnly={phoneLocked}
          style={phoneLocked ? { background: 'var(--surface-sunken)', color: 'var(--ink-muted)' } : undefined} />
        {phoneLocked && <span className="small" style={{ color: 'var(--success)', fontWeight: 600 }}>✓ Số đã xác minh bằng mã SMS</span>}
      </label>
      {state.error && <p className="error" role="alert">{state.error}</p>}
      <Submit />
    </form>
  );
}

'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { sendPhoneCode, type PhoneState } from '../phone-actions';

function Send() {
  const { pending } = useFormStatus();
  return <button className="btn btn-primary" type="submit" disabled={pending}>{pending ? <><span className="spin" aria-hidden />Đang gửi mã…</> : 'Gửi mã xác nhận'}</button>;
}

export function PhoneForm({ next }: { next: string }) {
  const [raw, action] = useFormState<PhoneState, FormData>(sendPhoneCode, {});
  const state = raw ?? {};
  return (
    <form action={action} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <input type="hidden" name="next" value={next} />
      <label className="field" htmlFor="phone">Số điện thoại
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="input" style={{ display: 'inline-flex', alignItems: 'center', width: 'auto', color: 'var(--ink-muted)' }}>🇻🇳 +84</span>
          <input id="phone" name="phone" className="input" type="tel" inputMode="tel" autoComplete="tel" placeholder="0912 345 678" required autoFocus style={{ flex: 1, fontSize: 18, letterSpacing: '.02em' }} />
        </div>
      </label>
      {state.error && <p className="error" role="alert" style={{ margin: 0 }}>{state.error}</p>}
      <Send />
      <p className="small muted" style={{ margin: 0 }}>Mã gửi qua tin nhắn SMS, hết hạn sau 5 phút. Phí tin nhắn do Nhà 28 trả.</p>
    </form>
  );
}

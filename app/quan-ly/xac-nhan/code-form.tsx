'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { resendCode, verifyCode, type VerifyState } from '../actions';

function Submit({ children, primary }: { children: React.ReactNode; primary?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button className={primary ? 'btn btn-primary' : 'btn'} type="submit" disabled={pending}>
      {pending ? 'Đang xử lý…' : children}
    </button>
  );
}

export function CodeForm() {
  const [rawState, verify] = useFormState<VerifyState, FormData>(verifyCode, {});
  const state = rawState ?? {}; // sau redirect cùng trang, Next.js trả undefined
  const [resendState, resend] = useFormState<VerifyState>(resendCode, {});
  const msg = state.error ? { cls: 'error', text: state.error } : resendState.error ? { cls: 'error', text: resendState.error } : resendState.info ? { cls: 'ok', text: resendState.info } : null;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <form action={verify} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <label className="field" htmlFor="code">
          Mã xác nhận
          <input id="code" name="code" className="input otp" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} required autoFocus />
        </label>
        <label className="check" htmlFor="remember">
          <input id="remember" name="remember" type="checkbox" /> Ghi nhớ thiết bị này trong 30 ngày
        </label>
        {msg && <p className={msg.cls} role="status">{msg.text}</p>}
        <Submit primary>Xác nhận</Submit>
      </form>
      <form action={resend}>
        <Submit>Gửi lại mã</Submit>
      </form>
    </div>
  );
}

'use client';

import { useEffect, useRef, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { resendPhoneCode, verifyPhoneCode, type PhoneState } from '../phone-actions';

const LEN = 6;
const COOLDOWN = 60;

function Verify({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return <button className="btn btn-primary" type="submit" disabled={pending || disabled}>{pending ? <><span className="spin" aria-hidden />Đang kiểm tra…</> : 'Xác nhận'}</button>;
}
function Resend({ wait }: { wait: number }) {
  const { pending } = useFormStatus();
  return <button className="btn" type="submit" disabled={pending || wait > 0}>{pending ? <><span className="spin" aria-hidden />Đang gửi…</> : wait > 0 ? `Gửi lại mã sau ${wait} giây` : 'Gửi lại mã'}</button>;
}

/** Một ô nhập thật phủ lên 6 ô hiển thị (không bị nhận phím hai lần); đủ 6 số tự xác nhận một lần. */
export function OtpForm({ phone, next }: { phone: string; next: string }) {
  const [raw, verify] = useFormState<PhoneState, FormData>(verifyPhoneCode, {});
  const state = raw ?? {};
  const [rawR, resend] = useFormState<PhoneState, FormData>(resendPhoneCode, {});
  const rs = rawR ?? {};
  const [code, setCode] = useState('');
  const [wait, setWait] = useState(COOLDOWN);
  const input = useRef<HTMLInputElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const last = useRef<string | null>(null);
  const failed = useRef<Set<string>>(new Set()); // mã đã bị báo sai: không tự gửi lại
  const [hint, setHint] = useState<string | null>(null);

  useEffect(() => { const t = setInterval(() => setWait((w) => (w > 0 ? w - 1 : 0)), 1000); return () => clearInterval(t); }, []);
  useEffect(() => { if (raw?.error) { if (last.current) failed.current.add(last.current); setCode(''); input.current?.focus(); } }, [raw]);
  useEffect(() => { if (rawR?.info) { setCode(''); last.current = null; setWait(COOLDOWN); input.current?.focus(); } }, [rawR]);
  useEffect(() => {
    if (code.length === LEN && last.current !== code && !failed.current.has(code)) { last.current = code; form.current?.requestSubmit(); }
    if (code.length < LEN) last.current = null;
  }, [code]);

  const active = Math.min(code.length, LEN - 1);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <form ref={form} action={verify} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <input type="hidden" name="phone" value={phone} /><input type="hidden" name="next" value={next} />
        <div className="otp-wrap" onClick={() => input.current?.focus()}>
          <div className="otp-boxes" aria-hidden>
            {Array.from({ length: LEN }, (_, i) => (
              <div key={i} className={`otp-box${state.error && !code ? ' bad' : ''}${i === active && code.length < LEN ? ' on' : ''}${code[i] ? ' filled' : ''}`}>{code[i] ?? ''}</div>
            ))}
          </div>
          <input ref={input} name="code" className="otp-input" value={code} onChange={(e) => {
              const v = e.target.value.replace(/\D/g, '').slice(0, LEN);
              const kind = (e.nativeEvent as InputEvent).inputType;
              // Trình duyệt / trình quản lý mật khẩu tự điền lại mã cũ đã sai: bỏ qua, giữ những gì đang gõ.
              if (failed.current.has(v) && kind !== 'insertText' && kind !== 'insertFromPaste') { setHint('Trình duyệt vừa tự điền lại mã cũ đã sai — đã bỏ qua. Hãy gõ mã trong email mới nhất.'); return; }
              setHint(failed.current.has(v) ? 'Mã này vừa bị báo sai. Kiểm tra email mới nhất hoặc bấm Gửi lại mã.' : null);
              setCode(v);
            }}
            inputMode="numeric" autoComplete="one-time-code" data-lpignore="true" data-1p-ignore="true" data-bwignore="true" data-form-type="other" maxLength={LEN} autoFocus aria-label="Mã xác nhận 6 số" />
        </div>
        {state.error && !code && <p className="error" role="alert" style={{ margin: 0 }}>{state.error}</p>}
        {hint && <p className="small" role="status" style={{ margin: 0, color: 'var(--warning)' }}>{hint}</p>}
        <Verify disabled={code.length < LEN || failed.current.has(code)} />
      </form>
      <form action={resend} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <input type="hidden" name="phone" value={phone} />
        <Resend wait={wait} />
        {rs.info && <p className="ok" role="status" style={{ margin: 0 }}>{rs.info}</p>}
        {rs.error && <p className="error" role="alert" style={{ margin: 0 }}>{rs.error}</p>}
      </form>
      <p className="small muted" style={{ margin: 0 }}>Không nhận được tin? Kiểm tra số điện thoại, chờ 1 phút rồi bấm Gửi lại mã.</p>
    </div>
  );
}

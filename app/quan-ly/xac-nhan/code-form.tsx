'use client';

import { useEffect, useRef, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { resendCode, verifyCode, type VerifyState } from '../actions';

const LEN = 6;

function VerifyButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button className="btn btn-primary" type="submit" disabled={pending || disabled}>
      {pending ? <><span className="spin" aria-hidden />Đang kiểm tra…</> : 'Xác nhận'}
    </button>
  );
}

function ResendButton() {
  const { pending } = useFormStatus();
  return <button className="btn" type="submit" disabled={pending}>{pending ? <><span className="spin" aria-hidden />Đang gửi…</> : 'Gửi lại mã'}</button>;
}

/**
 * Ô mã 6 số: MỘT ô nhập thật (trong suốt, phủ lên 6 ô hiển thị) — không chuyển con trỏ giữa các ô nên không bị
 * nhận phím hai lần (bộ gõ tiếng Việt, tự điền mã). Đủ 6 số thì tự xác nhận đúng một lần cho mỗi mã.
 */
export function CodeForm() {
  const [rawState, verify] = useFormState<VerifyState, FormData>(verifyCode, {});
  const state = rawState ?? {}; // sau redirect cùng trang, Next.js trả undefined
  const [rawResend, resend] = useFormState<VerifyState>(resendCode, {});
  const resendState = rawResend ?? {};
  const [code, setCode] = useState('');
  const [focused, setFocused] = useState(true);
  const input = useRef<HTMLInputElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const lastSent = useRef<string | null>(null);
  const failed = useRef<Set<string>>(new Set()); // mã đã bị báo sai: không tự gửi lại
  const [hint, setHint] = useState<string | null>(null);

  // Sai mã: xoá để nhập lại. Gửi mã mới: xoá mã cũ đang nhập.
  useEffect(() => { if (rawState?.error) { if (lastSent.current) failed.current.add(lastSent.current); setCode(''); input.current?.focus(); } }, [rawState]);
  useEffect(() => { if (rawResend?.info) { setCode(''); lastSent.current = null; input.current?.focus(); } }, [rawResend]);
  useEffect(() => {
    if (code.length === LEN && lastSent.current !== code && !failed.current.has(code)) { lastSent.current = code; form.current?.requestSubmit(); }
    if (code.length < LEN) lastSent.current = null;
  }, [code]);

  const active = Math.min(code.length, LEN - 1);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <form ref={form} action={verify} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Thiết bị của quản lý được ghi nhớ 30 ngày; chủ nhà thu hồi được bất cứ lúc nào. */}
        <input type="hidden" name="remember" value="on" />
        <label className="field" htmlFor="otp">Mã xác nhận</label>
        <div className="otp-wrap" onClick={() => input.current?.focus()}>
          <div className="otp-boxes" aria-hidden>
            {Array.from({ length: LEN }, (_, i) => (
              <div key={i} className={`otp-box${state.error && !code ? ' bad' : ''}${focused && i === active && code.length < LEN ? ' on' : ''}${code[i] ? ' filled' : ''}`}>
                {code[i] ?? ''}
              </div>
            ))}
          </div>
          <input
            ref={input}
            id="otp"
            name="code"
            className="otp-input"
            value={code}
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, '').slice(0, LEN);
              const kind = (e.nativeEvent as InputEvent).inputType;
              // Trình duyệt / trình quản lý mật khẩu tự điền lại mã cũ đã sai: bỏ qua, giữ những gì đang gõ.
              if (failed.current.has(v) && kind !== 'insertText' && kind !== 'insertFromPaste') { setHint('Trình duyệt vừa tự điền lại mã cũ đã sai — đã bỏ qua. Hãy gõ mã trong email mới nhất.'); return; }
              setHint(failed.current.has(v) ? 'Mã này vừa bị báo sai. Kiểm tra email mới nhất hoặc bấm Gửi lại mã.' : null);
              setCode(v);
            }}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            inputMode="numeric"
            autoComplete="one-time-code" data-lpignore="true" data-1p-ignore="true" data-bwignore="true" data-form-type="other"
            pattern="\d{6}"
            maxLength={LEN}
            autoFocus
            aria-label="Mã xác nhận 6 số"
          />
        </div>
        {state.error && !code && <p className="error" role="alert" style={{ margin: 0 }}>{state.error}</p>}
        {hint && <p className="small" role="status" style={{ margin: 0, color: 'var(--warning)' }}>{hint}</p>}
        <VerifyButton disabled={code.length < LEN || failed.current.has(code)} />
      </form>
      <form action={resend} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <ResendButton />
        {resendState.info && <p className="ok" role="status" style={{ margin: 0 }}>{resendState.info}</p>}
        {resendState.error && <p className="error" role="alert" style={{ margin: 0 }}>{resendState.error}</p>}
      </form>
    </div>
  );
}

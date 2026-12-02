'use client';

import { useEffect, useRef, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { resendCode, verifyCode, type VerifyState } from '../actions';

function Submit({ children, primary, disabled }: { children: React.ReactNode; primary?: boolean; disabled?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button className={primary ? 'btn btn-primary' : 'btn'} type="submit" disabled={pending || disabled}>
      {pending ? <><span className="spin" aria-hidden />Đang xử lý…</> : children}
    </button>
  );
}

const LEN = 6;

/** Ô nhập mã 6 số tách từng ô: tự nhảy ô, dán cả mã, xoá lùi; đủ 6 số thì tự xác nhận. */
export function CodeForm() {
  const [rawState, verify] = useFormState<VerifyState, FormData>(verifyCode, {});
  const state = rawState ?? {}; // sau redirect cùng trang, Next.js trả undefined
  const [resendState, resend] = useFormState<VerifyState>(resendCode, {});
  const [digits, setDigits] = useState<string[]>(Array(LEN).fill(''));
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const form = useRef<HTMLFormElement>(null);
  const code = digits.join('');

  // Sai mã: xoá các ô và đưa con trỏ về ô đầu để nhập lại.
  useEffect(() => { if (state.error) { setDigits(Array(LEN).fill('')); boxes.current[0]?.focus(); } }, [state]);
  useEffect(() => { if (code.length === LEN) form.current?.requestSubmit(); }, [code]);

  const fill = (from: number, text: string) => {
    const nums = text.replace(/\D/g, '').slice(0, LEN - from).split('');
    if (!nums.length) return;
    setDigits((d) => { const n = [...d]; nums.forEach((x, i) => { n[from + i] = x; }); return n; });
    boxes.current[Math.min(from + nums.length, LEN - 1)]?.focus();
  };

  const msg = state.error ? { cls: 'error', text: state.error } : resendState.error ? { cls: 'error', text: resendState.error } : resendState.info ? { cls: 'ok', text: resendState.info } : null;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <form ref={form} action={verify} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <input type="hidden" name="code" value={code} />
        {/* Thiết bị của quản lý được ghi nhớ 30 ngày; chủ nhà thu hồi được bất cứ lúc nào. */}
        <input type="hidden" name="remember" value="on" />
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="field" style={{ marginBottom: 8 }}>Mã xác nhận</legend>
          <div className="otp-boxes" role="group" aria-label="Mã xác nhận 6 số">
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => { boxes.current[i] = el; }}
                className={`otp-box${state.error ? ' bad' : ''}`}
                value={d}
                inputMode="numeric"
                autoComplete={i === 0 ? 'one-time-code' : 'off'}
                maxLength={LEN}
                autoFocus={i === 0}
                aria-label={`Số thứ ${i + 1}`}
                onFocus={(e) => e.currentTarget.select()}
                onChange={(e) => {
                  const v = e.target.value.replace(/\D/g, '');
                  if (v.length > 1) return fill(i, v); // dán / tự điền từ tin nhắn
                  setDigits((x) => { const n = [...x]; n[i] = v; return n; });
                  if (v && i < LEN - 1) boxes.current[i + 1]?.focus();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Backspace' && !digits[i] && i > 0) { e.preventDefault(); setDigits((x) => { const n = [...x]; n[i - 1] = ''; return n; }); boxes.current[i - 1]?.focus(); }
                  if (e.key === 'ArrowLeft' && i > 0) boxes.current[i - 1]?.focus();
                  if (e.key === 'ArrowRight' && i < LEN - 1) boxes.current[i + 1]?.focus();
                }}
                onPaste={(e) => { e.preventDefault(); fill(i, e.clipboardData.getData('text')); }}
              />
            ))}
          </div>
        </fieldset>
        {msg && <p className={msg.cls} role="status">{msg.text}</p>}
        <Submit primary disabled={code.length < LEN}>Xác nhận</Submit>
      </form>
      <form action={resend}>
        <Submit>Gửi lại mã</Submit>
      </form>
    </div>
  );
}

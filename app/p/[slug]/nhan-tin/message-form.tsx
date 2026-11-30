'use client';

import { useEffect, useRef } from 'react';
import { useFormState } from 'react-dom';
import { sendCustomerMessage, type FormState } from '@/app/khach-actions';
import { Submit } from '@/app/components/submit';

export function MessageForm({ slug }: { slug: string }) {
  const [rawState, action] = useFormState<FormState, FormData>(sendCustomerMessage, {});
  const state = rawState ?? {}; // sau redirect cùng trang, Next.js trả undefined
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.ok) ref.current?.reset(); }, [state]);
  return (
    <form ref={ref} action={action} className="composer" style={{ bottom: 0, paddingBottom: 12, flexDirection: 'column' }}>
      <input type="hidden" name="slug" value={slug} />
      {state.error && <p className="error" role="alert" style={{ margin: 0 }}>{state.error}</p>}
      <div style={{ display: 'flex', gap: 8 }}>
        <textarea className="input" name="body" rows={2} maxLength={2000} required placeholder="Nhập tin nhắn…" aria-label="Tin nhắn" style={{ flex: 1 }} />
        <Submit pending="…">Gửi</Submit>
      </div>
    </form>
  );
}

'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { confirmBooking, type FormState } from '@/app/khach-actions';

function Submit() {
  const { pending } = useFormStatus();
  return <button className="btn btn-primary" type="submit" disabled={pending}>{pending ? 'Đang đặt…' : 'Đặt lịch'}</button>;
}

export function ConfirmForm({ bookingId, name, phone, phoneLocked }: { bookingId: string; name: string; phone: string; phoneLocked?: boolean }) {
  const [rawState, action] = useFormState<FormState, FormData>(confirmBooking, {});
  const state = rawState ?? {}; // sau redirect cùng trang, Next.js trả undefined
  return (
    <form action={action} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h2 className="h2">Thông tin liên hệ</h2>
      <input type="hidden" name="booking_id" value={bookingId} />
      <label className="field" htmlFor="full_name">Họ và tên<input id="full_name" name="full_name" className="input" defaultValue={name} required /></label>
      <label className="field" htmlFor="phone">Số điện thoại
        <input id="phone" name="phone" className="input" type="tel" inputMode="tel" defaultValue={phone} required readOnly={phoneLocked}
          style={phoneLocked ? { background: 'var(--surface-sunken)', color: 'var(--ink-muted)' } : undefined} />
        {phoneLocked && <span className="small" style={{ color: 'var(--success)', fontWeight: 600 }}>✓ Số đã xác minh qua Telegram — quản lý sẽ gọi số này</span>}
      </label>
      <label className="field" htmlFor="note">Ghi chú cho quản lý <span className="small muted" style={{ fontWeight: 400 }}>(không bắt buộc)</span>
        <textarea id="note" name="note" className="input" rows={3} maxLength={500} placeholder="Ví dụ: có chỗ để xe máy không?" />
      </label>
      <p className="note" style={{ margin: 0 }}>Bấm “Đặt lịch” là chốt ngay; lịch hẹn được gửi qua email. Đổi hoặc huỷ trước 2 giờ để không bị tính vắng mặt. Bạn có thể đi một mình hoặc cùng 1 người.</p>
      {state.error && <p className="error" role="alert">{state.error}</p>}
      <Submit />
    </form>
  );
}

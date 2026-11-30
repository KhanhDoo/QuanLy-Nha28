'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { cancelBooking, type FormState } from '@/app/khach-actions';

const REASONS = ['Bận đột xuất', 'Đã tìm được phòng khác', 'Giá chưa phù hợp', 'Muốn xem phòng khác', 'Lý do khác'];

function Submit() {
  const { pending } = useFormStatus();
  return <button className="btn" type="submit" disabled={pending} style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}>{pending ? 'Đang huỷ…' : 'Xác nhận huỷ lịch'}</button>;
}

/** Huỷ lịch kèm lý do (BR-21). Huỷ trong vòng 2 giờ được ghi là huỷ muộn (BR-23). */
export function CancelForm({ bookingId, late }: { bookingId: string; late: boolean }) {
  const [rawState, action] = useFormState<FormState, FormData>(cancelBooking, {});
  const state = rawState ?? {}; // sau redirect cùng trang, Next.js trả undefined
  return (
    <details className="choose">
      <summary className="btn">Huỷ lịch</summary>
      <form action={action} style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
        <input type="hidden" name="booking_id" value={bookingId} />
        <b>Vì sao bạn huỷ?</b>
        {REASONS.map((r, i) => (
          <label key={r} className="radio"><input type="radio" name="reason" value={r} defaultChecked={i === 0} />{r}</label>
        ))}
        <textarea name="reason_note" className="input" rows={2} maxLength={300} placeholder="Ghi chú thêm (không bắt buộc)" aria-label="Ghi chú thêm" />
        {late && <p className="note" style={{ margin: 0 }}>Còn dưới 2 giờ tới giờ xem: lịch vẫn huỷ được nhưng sẽ ghi là “huỷ muộn”.</p>}
        {state.error && <p className="error" role="alert">{state.error}</p>}
        <Submit />
      </form>
    </details>
  );
}

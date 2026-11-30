'use client';

import { useEffect, useRef, useState } from 'react';
import { useFormState } from 'react-dom';
import { Submit } from '@/app/components/submit';
import { DateInput } from '@/app/components/date-input';
import { setRoomStatus, type StatusFormState } from '../../actions';

const OPTIONS: [string, string, string][] = [
  ['trong', 'Còn trống', 'Khách đặt lịch bình thường.'],
  ['dang_giu', 'Đang giữ', 'Có khách đặt cọc giữ chỗ. Lịch xem trong thời gian giữ tạm hoãn, khách không đặt được ngày đó.'],
  ['da_thue', 'Đã thuê', 'Tắt đường dẫn, huỷ các lịch sắp tới.'],
  ['dang_sua', 'Đang sửa', 'Tạm ngừng nhận lịch, huỷ các lịch sắp tới.'],
];

export function StatusForm({ roomId, status, heldUntil, upcoming }: { roomId: string; status: string; heldUntil: string; upcoming: number }) {
  const [rawState, action] = useFormState<StatusFormState, FormData>(setRoomStatus, {});
  const state = rawState ?? {}; // sau redirect cùng trang, Next.js trả undefined
  const [choice, setChoice] = useState(status);
  const [date, setDate] = useState(heldUntil);
  const [touched, setTouched] = useState(false);
  const dateRef = useRef<HTMLInputElement>(null);
  const missing = choice === 'dang_giu' && !/^\d{2}\/\d{2}\/\d{4}$/.test(date);
  const showDateError = choice === 'dang_giu' && ((touched && missing) || state.field === 'held_until');
  useEffect(() => { if (state.field === 'held_until') dateRef.current?.focus(); }, [state]);
  return (
    <form action={action} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
      onSubmit={(e) => { if (missing) { e.preventDefault(); setTouched(true); dateRef.current?.focus(); } }}>
      <input type="hidden" name="room_id" value={roomId} />
      <b>Trạng thái phòng</b>
      {OPTIONS.map(([k, t, hint]) => (
        <label key={k} className="radio" style={{ alignItems: 'flex-start' }}>
          <input type="radio" name="status" value={k} checked={choice === k} onChange={() => { setChoice(k); setTouched(false); }} style={{ marginTop: 2 }} />
          <span><span style={{ display: 'block', fontWeight: 600 }}>{t}</span><span className="small muted">{hint}</span></span>
        </label>
      ))}
      {choice === 'dang_giu' && (
        <label className="field">Giữ phòng đến hết ngày *
          <DateInput ref={dateRef} name="held_until" value={date} invalid={showDateError} required
            onChange={(e) => setDate(e.target.value)} onBlur={() => setTouched(true)} />
          {showDateError && <span className="error" role="alert" style={{ fontWeight: 600 }}>{state.field === 'held_until' && state.error ? state.error : 'Bắt buộc nhập ngày giữ phòng (dd/mm/yyyy).'}</span>}
        </label>
      )}
      {(choice === 'da_thue' || choice === 'dang_sua') && upcoming > 0 && (
        <p className="note" style={{ margin: 0, color: 'var(--danger)' }}>Sẽ huỷ {upcoming} lịch sắp tới và email báo khách.</p>
      )}
      {state.error && state.field !== 'held_until' && <p className="error" role="alert">{state.error}</p>}
      <p className="small muted" style={{ margin: 0 }}>Thao tác được ghi vào nhật ký kèm tên người làm.</p>
      <Submit confirm={choice === 'da_thue' || choice === 'dang_sua' ? 'Cập nhật trạng thái phòng?' : undefined}>Lưu trạng thái</Submit>
    </form>
  );
}

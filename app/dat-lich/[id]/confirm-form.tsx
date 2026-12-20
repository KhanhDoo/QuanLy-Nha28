'use client';

import { useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { confirmBooking, type FormState } from '@/app/khach-actions';
import { DateInput } from '@/app/components/date-input';
import { parseVnDate } from '@/lib/booking/time';
import { OCCUPANCY } from '@/lib/house';

function Submit() {
  const { pending } = useFormStatus();
  return <button className="bk-btn bk-btn-1 full" type="submit" disabled={pending}>{pending ? 'Đang đặt…' : 'Xác nhận lịch xem'}</button>;
}

export function ConfirmForm({ bookingId, name, phone, phoneLocked, today, reminders }: { bookingId: string; name: string; phone: string; phoneLocked?: boolean; today: string; reminders: string[] }) {
  const [rawState, action] = useFormState<FormState, FormData>(confirmBooking, {});
  const state = rawState ?? {}; // sau redirect cùng trang, Next.js trả undefined
  const [adults, setAdults] = useState('2');
  const [kids, setKids] = useState('0');
  const [badDate, setBadDate] = useState(false);
  const check = (e: React.FormEvent<HTMLFormElement>) => {
    const el = e.currentTarget.elements.namedItem('move_in') as HTMLInputElement;
    const bad = el.value.trim() !== '' && (parseVnDate(el.value) ?? '') < today;
    setBadDate(bad);
    if (bad) { e.preventDefault(); el.focus(); }
  };
  const over = +adults > OCCUPANCY.adults || +kids > OCCUPANCY.children;
  return (
    <form action={action} onSubmit={check}>
      <input type="hidden" name="booking_id" value={bookingId} />
      <div className="bk-field">
        <label htmlFor="full_name">Họ và tên</label>
        <input id="full_name" name="full_name" autoComplete="name" defaultValue={name} required />
      </div>
      <div className="bk-field">
        <label htmlFor="phone">Số điện thoại</label>
        <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" defaultValue={phone} required readOnly={phoneLocked} aria-describedby="phone-hint"
          className={phoneLocked ? 'locked' : undefined} />
        <p className="small muted" id="phone-hint" style={{ margin: '6px 0 0' }}>
          {phoneLocked ? <span style={{ color: 'var(--success)', fontWeight: 600 }}>✓ Số đã xác minh. </span> : null}
          Quản lý gọi số này để xác nhận và nhắc lịch.
        </p>
      </div>
      <div className="bk-field">
        <label htmlFor="viewers">Số người đi xem</label>
        <select id="viewers" name="viewers" defaultValue="1"><option value="1">1 người</option><option value="2">2 người</option><option value="3">3 người</option></select>
      </div>
      <div className="bk-pair">
        <div className="bk-field">
          <label htmlFor="adults">Người lớn sẽ ở</label>
          <select id="adults" name="adults" value={adults} onChange={(e) => setAdults(e.target.value)}><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4 trở lên</option></select>
        </div>
        <div className="bk-field">
          <label htmlFor="kids">Trẻ em sẽ ở</label>
          <select id="kids" name="kids" value={kids} onChange={(e) => setKids(e.target.value)}><option value="0">Không có</option><option value="1">1 bé</option><option value="2">2 bé trở lên</option></select>
        </div>
      </div>
      {over && <p className="small" role="status" style={{ color: 'var(--warning)', margin: '-8px 0 20px' }}>Nhà nhận {OCCUPANCY.label.toLowerCase()} mỗi phòng. Bạn vẫn đặt xem được, quản lý sẽ trao đổi thêm.</p>}
      <div className="bk-field">
        <label htmlFor="move_in">Ngày muốn dọn vào <span className="muted" style={{ fontWeight: 400 }}>(không bắt buộc)</span></label>
        <DateInput id="move_in" name="move_in" className="" invalid={badDate} aria-describedby="move-in-error" onInput={() => setBadDate(false)} />
        <p className="small" id="move-in-error" role="alert" style={{ color: 'var(--danger)', margin: badDate ? '6px 0 0' : 0 }}>{badDate ? 'Nhập ngày dạng dd/mm/yyyy, từ hôm nay trở đi.' : ''}</p>
      </div>
      <div className="bk-field">
        <label htmlFor="note">Ghi chú <span className="muted" style={{ fontWeight: 400 }}>(không bắt buộc)</span></label>
        <textarea id="note" name="note" rows={3} maxLength={500} placeholder="Ví dụ: tôi đi xe máy, muốn hỏi chỗ để xe" />
      </div>
      {reminders.length > 0 && (
        <div className="bk-note" style={{ marginBottom: 20 }}>
          <h3 className="bk-h3">Trước khi bạn đến</h3>
          {reminders.map((r) => <p key={r} className="small" style={{ margin: '4px 0 0' }}>{r}</p>)}
        </div>
      )}
      {state.error && <p className="error" role="alert" style={{ margin: '0 0 12px' }}>{state.error}</p>}
      <Submit />
      <p className="small muted" style={{ textAlign: 'center', margin: '12px 0 0' }}>Xem phòng miễn phí, chưa cần đặt cọc.</p>
    </form>
  );
}

'use client';

import { useState } from 'react';
import { useFormState } from 'react-dom';
import { confirmBooking, type FormState } from '@/app/khach-actions';
import { DateInput } from '@/app/components/date-input';
import { Submit } from '@/app/components/submit';
import { parseVnDate } from '@/lib/booking/time';
import { HOUSE } from '@/lib/viewing';

type Errors = { full_name?: string; phone?: string; move_in?: string };
const opts = (list: [string, string][]) => list.map(([v, t]) => <option key={v} value={v}>{t}</option>);

export function ConfirmForm({ bookingId, name, phone, phoneLocked, today }: { bookingId: string; name: string; phone: string; phoneLocked?: boolean; today: string }) {
  const [rawState, action] = useFormState<FormState, FormData>(confirmBooking, {});
  const state = rawState ?? {}; // sau redirect cùng trang, Next.js trả undefined
  const [bad, setBad] = useState<Errors>({});
  const [adults, setAdults] = useState('2');
  const [kids, setKids] = useState('0');
  const over = Number(adults) > 2 || Number(kids) > 1;

  const check = (e: React.FormEvent<HTMLFormElement>) => {
    const f = e.currentTarget, d = new FormData(f), out: Errors = {};
    if (!String(d.get('full_name')).trim()) out.full_name = 'Nhập họ tên để quản lý biết gọi bạn là gì.';
    if (!phoneLocked && !/^(\+84|0)\d{9,10}$/.test(String(d.get('phone')).replace(/[\s.-]/g, ''))) out.phone = 'Nhập số điện thoại 10 số, bắt đầu bằng 0.';
    const move = String(d.get('move_in')).trim();
    if (move && (parseVnDate(move) ?? '') < today) out.move_in = 'Nhập ngày dạng dd/mm/yyyy, từ hôm nay trở đi.';
    setBad(out);
    const first = (['full_name', 'phone', 'move_in'] as const).find((k) => out[k]);
    if (first) { e.preventDefault(); (f.elements.namedItem(first) as HTMLElement).focus(); }
  };

  return (
    <form action={action} onSubmit={check} noValidate>
      <input type="hidden" name="booking_id" value={bookingId} />
      <div className="k-field">
        <label htmlFor="full_name">Họ và tên</label>
        <input id="full_name" name="full_name" autoComplete="name" defaultValue={name} required aria-invalid={!!bad.full_name} aria-describedby="e-name" />
        <p className="small k-bad" id="e-name">{bad.full_name}</p>
      </div>
      <div className="k-field">
        <label htmlFor="phone">Số điện thoại</label>
        <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" defaultValue={phone} required readOnly={phoneLocked} aria-invalid={!!bad.phone} aria-describedby="h-phone e-phone" />
        <p className={`small ${phoneLocked ? 'k-ok' : 'muted'}`} id="h-phone">{phoneLocked ? 'Số đã xác minh. Quản lý gọi số này để xác nhận và nhắc lịch.' : 'Quản lý gọi số này để xác nhận và nhắc lịch.'}</p>
        <p className="small k-bad" id="e-phone">{bad.phone}</p>
      </div>
      <div className="k-field">
        <label htmlFor="visitors">Số người đi xem</label>
        <select id="visitors" name="visitors" defaultValue="1">{opts([['1', '1 người'], ['2', '2 người'], ['3', '3 người']])}</select>
      </div>
      <div className="k-two">
        <div className="k-field"><label htmlFor="adults">Người lớn sẽ ở</label>
          <select id="adults" name="adults" value={adults} onChange={(e) => setAdults(e.target.value)}>{opts([['1', '1'], ['2', '2'], ['3', '3'], ['4', '4 trở lên']])}</select></div>
        <div className="k-field"><label htmlFor="kids">Trẻ em sẽ ở</label>
          <select id="kids" name="kids" value={kids} onChange={(e) => setKids(e.target.value)}>{opts([['0', 'Không có'], ['1', '1 bé'], ['2', '2 bé trở lên']])}</select></div>
      </div>
      <div role="status">{over && <p className="small k-warn" style={{ margin: '-8px 0 20px' }}>Nhà nhận tối đa 2 người lớn + 1 trẻ em mỗi phòng. Bạn vẫn đặt xem được, quản lý sẽ trao đổi thêm.</p>}</div>
      <div className="k-field">
        <label htmlFor="move_in">Ngày muốn dọn vào (không bắt buộc)</label>
        <DateInput id="move_in" name="move_in" className="" aria-invalid={!!bad.move_in} aria-describedby="e-move" />
        <p className="small k-bad" id="e-move">{bad.move_in}</p>
      </div>
      <div className="k-field">
        <label htmlFor="note">Ghi chú (không bắt buộc)</label>
        <textarea id="note" name="note" rows={3} maxLength={500} />
      </div>
      <div className="k-note" style={{ marginBottom: 20 }}>
        <h3>Trước khi bạn đến</h3>
        <p className="small">Thang máy chưa có, {HOUSE.unfinishedNote}. Nhà không nuôi thú cưng.</p>
        <p className="small" style={{ marginTop: 8 }}>Đổi hoặc huỷ miễn phí trước giờ xem 2 tiếng. Tối đa 2 lần đổi.</p>
      </div>
      {state.error && <div className="k-alert" role="alert"><h3>{state.error}</h3></div>}
      <Submit className="btn btn-primary k-block" pending="Đang đặt…">Xác nhận lịch xem</Submit>
      <p className="small muted" style={{ textAlign: 'center', marginTop: 12 }}>Xem phòng miễn phí, chưa cần đặt cọc.</p>
    </form>
  );
}

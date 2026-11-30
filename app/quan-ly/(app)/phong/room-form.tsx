'use client';

import { useFormState } from 'react-dom';
import type { StaffRoom } from '@/lib/staff/queries';
import type { RoomFormState } from '../actions';
import { Submit } from '@/app/components/submit';
import { PhotoPicker } from '@/app/components/photo-picker';

const F = ({ name, label, v, type = 'text', hint }: { name: string; label: string; v?: string | number | null; type?: string; hint?: string }) => (
  <label className="field">{label}
    <input className="input" name={name} type={type} inputMode={type === 'num' ? 'numeric' : undefined} defaultValue={v ?? ''} />
    {hint && <span className="small muted" style={{ fontWeight: 400 }}>{hint}</span>}
  </label>
);

/** Biểu mẫu thông tin phòng: giá, chi phí, tiện ích (QL-20, chỉ chủ nhà). */
export function RoomForm({ room, action, isNew }: { room?: StaffRoom; action: (s: RoomFormState, f: FormData) => Promise<RoomFormState>; isNew?: boolean }) {
  const [rawState, formAction] = useFormState(action, {});
  const state = rawState ?? {}; // sau redirect cùng trang, Next.js trả undefined
  return (
    <form action={formAction} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {room && <input type="hidden" name="room_id" value={room.id} />}
      <F name="name" label="Tên phòng *" v={room?.name} />
      {isNew && <F name="slug" label="Mã đường dẫn" hint="Để trống sẽ tự tạo từ tên phòng, ví dụ “phong-302” → /p/phong-302" />}
      <F name="address" label="Địa chỉ" v={room?.address} />
      <div className="form-grid">
        <F name="price_vnd" label="Giá thuê / tháng (đ)" v={room?.price_vnd} type="num" />
        <F name="deposit_months" label="Đặt cọc (số tháng)" v={room?.deposit_months} type="num" hint="Ví dụ 1 hoặc 2" />
        <F name="area_m2" label="Diện tích (m²)" v={room?.area_m2} type="num" />
        <F name="electricity_vnd_kwh" label="Điện (đ/kWh)" v={room?.electricity_vnd_kwh} type="num" />
        <F name="water_vnd_person" label="Nước (đ/người)" v={room?.water_vnd_person} type="num" />
        <F name="service_fee_vnd" label="Phí dịch vụ (đ/tháng)" v={room?.service_fee_vnd} type="num" />
        <F name="internet_vnd" label="Internet (đ/tháng)" v={room?.internet_vnd} type="num" />
        <F name="parking_vnd" label="Gửi xe máy (đ/xe)" v={room?.parking_vnd} type="num" />
      </div>
      <label className="field">Tiện ích (mỗi dòng một mục)
        <textarea className="input" name="amenities" rows={4} defaultValue={room?.amenities.join('\n') ?? ''} placeholder={'Điều hoà\nMáy giặt chung\nBan công'} />
      </label>
      <label className="field">Mô tả
        <textarea className="input" name="description" rows={4} maxLength={2000} defaultValue={room?.description ?? ''} />
      </label>
      {isNew && (
        <div className="field">Ảnh phòng
          <PhotoPicker />
        </div>
      )}
      {state.error && <p className="error" role="alert">{state.error}</p>}
      <Submit pending={isNew ? 'Đang tạo phòng và tải ảnh…' : 'Đang lưu…'}>{isNew ? 'Tạo phòng' : 'Lưu thay đổi'}</Submit>
    </form>
  );
}

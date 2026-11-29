import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireStaff } from '@/lib/auth/server';
import { getStaffRoom, listRoomSlots, listStaffBookings, photoUrl } from '@/lib/staff/queries';
import { allowed } from '@/lib/staff/scope';
import { siteUrl } from '@/lib/env';
import { fmtDay, fmtTime, formatVnd } from '@/lib/booking/time';
import { Submit } from '@/app/components/submit';
import { Icon } from '@/app/components/icons';
import { Flash, Head, ROOM_STATUS, RoomChip } from '../../../_ui/bits';
import { setRoomStatus, toggleLink } from '../../actions';
import { CopyLink } from './copy-link';

export const dynamic = 'force-dynamic';

export default async function RoomDetail({ params, searchParams }: { params: { id: string }; searchParams: { ok?: string; loi?: string } }) {
  const ctx = await requireStaff();
  const room = await getStaffRoom(ctx, params.id);
  if (!room) notFound();
  const now = new Date();
  const week = new Date(now.getTime() + 7 * 86400_000);
  const [slots, upcoming] = await Promise.all([
    listRoomSlots(room.id, now, week),
    listStaffBookings(ctx, { from: now, to: new Date(now.getTime() + 30 * 86400_000), statuses: ['confirmed', 'room_held'], roomId: room.id }),
  ]);
  const free = slots.filter((s) => !s.booking && s.starts_at.getTime() - now.getTime() >= 4 * 3600_000).length;
  const link = `${siteUrl()}/p/${room.slug}`;
  const canStatus = allowed(ctx, 'mark_rented', room.id);
  const photo = room.room_photos?.sort((a, b) => a.sort - b.sort)[0];
  return (
    <main className="staff-body">
      <Head title={room.name} back="/quan-ly/phong" action={allowed(ctx, 'admin') ? <Link className="btn btn-sm" href={`/quan-ly/phong/${room.id}/sua`}><Icon name="edit" size={16} />Sửa</Link> : undefined} />
      <Flash {...searchParams} />
      {photo && <img src={photoUrl(photo.storage_path)} alt="" style={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 16 }} />}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <RoomChip status={room.status} />
        {room.status === 'dang_giu' && room.held_until && <span className="small muted">đến {room.held_until.split('-').reverse().join('/')}</span>}
        <span className="chip">{formatVnd(room.price_vnd)}/tháng</span>
        {room.area_m2 && <span className="chip">{room.area_m2} m²</span>}
      </div>

      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="row-line">
          <div><b>Đường dẫn đặt lịch</b><span className="small muted">{room.link_enabled ? 'Đang bật — gửi cho khách qua Zalo/Facebook' : 'Đang tắt — khách mở sẽ thấy “Đường dẫn đã tắt”'}</span></div>
          <span className={`chip ${room.link_enabled ? 'ok' : ''}`}>{room.link_enabled ? 'Bật' : 'Tắt'}</span>
        </div>
        <CopyLink url={link} />
        {canStatus && (
          <form action={toggleLink}>
            <input type="hidden" name="room_id" value={room.id} /><input type="hidden" name="on" value={room.link_enabled ? '0' : '1'} />
            <Submit className="btn btn-sm">{room.link_enabled ? 'Tắt đường dẫn' : 'Bật đường dẫn'}</Submit>
          </form>
        )}
      </section>

      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="row-line">
          <div><b>Lịch rảnh 7 ngày tới</b><span className="small muted">{free} giờ khách còn đặt được · {slots.length - free} giờ đã có lịch hoặc quá gần</span></div>
        </div>
        <Link className="btn btn-sm" href={`/quan-ly/phong/${room.id}/lich-ranh`}><Icon name="cal" size={16} />{allowed(ctx, 'edit_availability', room.id) ? 'Sửa lịch rảnh' : 'Xem lịch rảnh'}</Link>
        {free === 0 && room.link_enabled && <span className="small" style={{ color: 'var(--warning)' }}>Chưa có giờ trống: khách mở đường dẫn sẽ không chọn được giờ.</span>}
      </section>

      {canStatus && (
        <section className="card">
          <form action={setRoomStatus} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input type="hidden" name="room_id" value={room.id} />
            <b>Trạng thái phòng</b>
            {Object.entries(ROOM_STATUS).map(([k, [t]]) => (
              <label key={k} className="radio"><input type="radio" name="status" value={k} defaultChecked={room.status === k} />{t}</label>
            ))}
            <label className="field">Giữ phòng đến ngày (khi chọn “Đang giữ”)
              <input className="input" type="date" name="held_until" defaultValue={room.held_until ?? ''} />
            </label>
            <p className="note" style={{ margin: 0 }}>“Đã thuê” và “Đang sửa” sẽ huỷ {upcoming.length} lịch sắp tới và email báo khách. “Đã thuê” tự tắt đường dẫn. Thao tác được ghi vào nhật ký kèm tên người làm.</p>
            <Submit confirm="Cập nhật trạng thái phòng?">Lưu trạng thái</Submit>
          </form>
        </section>
      )}

      <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <h2 className="section-title">Lịch sắp tới<span className="chip">{upcoming.length}</span></h2>
        {upcoming.length ? (
          <div className="list">
            {upcoming.map((b) => (
              <Link key={b.id} className="item" href={`/quan-ly/lich-hen/${b.id}`}>
                <span className="t">{fmtTime(b.starts_at)}</span>
                <span className="grow"><b>{b.customer.full_name ?? 'Khách'}</b><div className="sub">{fmtDay(b.starts_at)}</div></span>
                <Icon name="chev" size={18} />
              </Link>
            ))}
          </div>
        ) : <div className="empty-box">Chưa có lịch hẹn.</div>}
      </section>
    </main>
  );
}

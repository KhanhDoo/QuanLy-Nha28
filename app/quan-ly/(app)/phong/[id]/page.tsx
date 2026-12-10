import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireStaff } from '@/lib/auth/server';
import { getStaffRoom, listFollowups, listRoomSlots, listStaffBookings, photoUrl } from '@/lib/staff/queries';
import { FollowupList } from '../../../_ui/followups';
import { allowed } from '@/lib/staff/scope';
import { siteUrl } from '@/lib/env';
import { fmtDay, fmtTime, formatVnd, fmtIsoDate } from '@/lib/booking/time';
import { Submit } from '@/app/components/submit';
import { Icon } from '@/app/components/icons';
import { Flash, Head, RoomChip } from '../../../_ui/bits';
import { deleteRoom, duplicateRoom, toggleLink } from '../../actions';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { StatusForm } from './status-form';
import { CopyLink } from './copy-link';

export const dynamic = 'force-dynamic';

export default async function RoomDetail({ params, searchParams }: { params: { id: string }; searchParams: { ok?: string; loi?: string } }) {
  const ctx = await requireStaff();
  const room = await getStaffRoom(ctx, params.id);
  if (!room) notFound();
  const now = new Date();
  const week = new Date(now.getTime() + 7 * 86400_000);
  const [slots, upcoming, followups] = await Promise.all([
    listRoomSlots(room.id, now, week),
    listStaffBookings(ctx, { from: now, to: new Date(now.getTime() + 30 * 86400_000), statuses: ['confirmed', 'room_held'], roomId: room.id }),
    listFollowups(ctx, room.id),
  ]);
  const free = slots.filter((s) => !s.booking && s.starts_at.getTime() - now.getTime() >= 4 * 3600_000).length;
  const pastCount = allowed(ctx, 'admin') ? (await createSupabaseAdmin().from('bookings').select('id', { count: 'exact', head: true }).eq('room_id', room.id)).count ?? 0 : 0;
  const link = `${siteUrl()}/p/${room.slug}`;
  const canStatus = allowed(ctx, 'mark_rented', room.id);
  const photo = room.room_photos?.sort((a, b) => a.sort - b.sort)[0];
  return (
    <main className="staff-body">
      <Head title={room.name} back="/quan-ly/phong" action={allowed(ctx, 'admin') ? <Link className="btn btn-sm" href={`/quan-ly/phong/${room.id}/sua`}><Icon name="edit" size={16} />Sửa</Link> : undefined} />
      <Flash {...searchParams} />
      <FollowupList items={followups} back={`/quan-ly/phong/${room.id}`} showRoom={false} />
      {photo && <img src={photoUrl(photo.storage_path)} alt="" style={{ width: '100%', height: 325, objectFit: 'cover', borderRadius: 16 }} />}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <RoomChip status={room.status} />
        {room.status === 'dang_giu' && room.held_until && <span className="small muted">đến {fmtIsoDate(room.held_until)}</span>}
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

      {allowed(ctx, 'admin') && (
        <details className="card">
          <summary style={{ cursor: 'pointer' }}><b>Nhân bản phòng</b> <span className="small muted">· tạo phòng giống hệt (cùng loại)</span></summary>
          <form action={duplicateRoom} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
            <input type="hidden" name="room_id" value={room.id} />
            <label className="small muted" htmlFor="dup-name">Chép thông tin, giá, ảnh và giờ rảnh sắp tới sang phòng mới.</label>
            <input id="dup-name" className="input" name="name" required maxLength={80} placeholder="Tên phòng mới, ví dụ Phòng 102" />
            <Submit className="btn btn-sm">Tạo phòng giống phòng này</Submit>
          </form>
        </details>
      )}

      {allowed(ctx, 'admin') && (
        <details className="card">
          <summary style={{ cursor: 'pointer', color: 'var(--danger)' }}><b>Xoá phòng</b></summary>
          <form action={deleteRoom} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
            <input type="hidden" name="room_id" value={room.id} />
            <p className="small muted" style={{ margin: 0 }}>
              Xoá hẳn phòng, ảnh và giờ rảnh. Không hoàn tác được.
              {pastCount ? ` ${pastCount} lịch hẹn cũ của phòng này cũng bị xoá (khách vẫn còn trong danh sách).` : ''}
              {' '}Chỉ muốn tạm ẩn thì bấm “Tắt đường dẫn” ở trên.
            </p>
            {upcoming.length > 0
              ? <p className="small" style={{ color: 'var(--danger)', margin: 0 }}>Còn {upcoming.length} lịch hẹn sắp tới: huỷ trước rồi mới xoá được.</p>
              : <>
                  <label className="small" htmlFor="del-confirm">Gõ <b>{room.name}</b> để xác nhận</label>
                  <input id="del-confirm" className="input" name="confirm" required autoComplete="off" />
                  <Submit className="btn btn-sm" confirm={`Xoá hẳn ${room.name}?`} style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}>Xoá phòng này</Submit>
                </>}
          </form>
        </details>
      )}

      {canStatus && (
        <section className="card">
          <StatusForm roomId={room.id} status={room.status} heldUntil={fmtIsoDate(room.held_until)} upcoming={upcoming.length} />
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

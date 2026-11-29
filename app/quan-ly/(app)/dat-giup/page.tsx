import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireStaff } from '@/lib/auth/server';
import { listRoomSlots, listStaffRooms } from '@/lib/staff/queries';
import { allowed } from '@/lib/staff/scope';
import { dayKey, fmtDay, fmtTime } from '@/lib/booking/time';
import { Submit } from '@/app/components/submit';
import { Flash, Head } from '../../_ui/bits';
import { createBookingForCustomer } from '../actions';

export const metadata = { title: 'Đặt lịch giúp khách' };
export const dynamic = 'force-dynamic';

/** QL-15: khách gọi điện / nhắn tin, quản lý đặt giúp. Khách cũ tìm theo SĐT. */
export default async function BookForCustomer({ searchParams }: { searchParams: { phong?: string; loi?: string } }) {
  const ctx = await requireStaff();
  if (!allowed(ctx, 'manage_bookings')) redirect('/quan-ly?loi=FORBIDDEN');
  const rooms = (await listStaffRooms(ctx)).filter((r) => r.status !== 'da_thue' && r.status !== 'dang_sua');
  const room = rooms.find((r) => r.id === searchParams.phong) ?? rooms[0];
  const now = new Date();
  const slots = room ? (await listRoomSlots(room.id, new Date(now.getTime() + 30 * 60_000), new Date(now.getTime() + 14 * 86400_000))).filter((s) => !s.booking) : [];
  const byDay = new Map<string, typeof slots>();
  for (const s of slots) { const k = dayKey(s.starts_at); byDay.set(k, [...(byDay.get(k) ?? []), s]); }
  return (
    <main className="staff-body">
      <Head title="Đặt giúp khách" back="/quan-ly" />
      <Flash loi={searchParams.loi} />
      {rooms.length === 0 ? <div className="empty-box">Không có phòng nào đang nhận lịch.</div> : (
        <>
          <nav className="seg" aria-label="Chọn phòng">
            {rooms.map((r) => <Link key={r.id} href={`/quan-ly/dat-giup?phong=${r.id}`} aria-current={room?.id === r.id ? 'true' : undefined}>{r.name}</Link>)}
          </nav>
          {slots.length === 0 ? (
            <div className="empty-box">Phòng này chưa có giờ trống. <Link href={`/quan-ly/phong/${room!.id}/lich-ranh`}>Thêm lịch rảnh</Link></div>
          ) : (
            <form action={createBookingForCustomer} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <input type="hidden" name="back" value={`/quan-ly/dat-giup?phong=${room!.id}`} />
              <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <legend className="section-title" style={{ marginBottom: 8 }}>1. Chọn giờ</legend>
                {[...byDay.entries()].map(([k, list]) => (
                  <div key={k} className="slot-day">
                    <b>{fmtDay(list[0].starts_at)}</b>
                    <div className="checks">
                      {list.map((s) => <label key={s.id}><input type="radio" name="slot_id" value={s.id} required />{fmtTime(s.starts_at)}</label>)}
                    </div>
                  </div>
                ))}
              </fieldset>
              <h2 className="section-title">2. Thông tin khách</h2>
              <div className="form-grid">
                <label className="field">Họ tên *<input className="input" name="full_name" required maxLength={80} autoComplete="off" /></label>
                <label className="field">Số điện thoại *<input className="input" name="phone" required inputMode="tel" placeholder="0912345678" autoComplete="off" /></label>
              </div>
              <label className="field">Ghi chú<textarea className="input" name="note" rows={2} maxLength={500} placeholder="Khách hỏi gì, đi mấy người…" /></label>
              <p className="note" style={{ margin: 0 }}>Khách cũ (cùng SĐT) dùng lại hồ sơ, giữ nguyên lịch sử vắng mặt. Đặt giúp được cả giờ gần (dưới 4 giờ).</p>
              <Submit>Đặt lịch</Submit>
            </form>
          )}
        </>
      )}
    </main>
  );
}

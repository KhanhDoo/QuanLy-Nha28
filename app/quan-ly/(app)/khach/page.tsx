import Link from 'next/link';
import { requireStaff } from '@/lib/auth/server';
import { listInterested, listStaffRooms } from '@/lib/staff/queries';
import { fmtDay } from '@/lib/booking/time';
import { Submit } from '@/app/components/submit';
import { Flash, Head } from '../../_ui/bits';
import { addInterested, updateInterested } from '../actions';

export const metadata = { title: 'Khách quan tâm' };
export const dynamic = 'force-dynamic';

const REASON: Record<string, string> = { considering: 'Đang cân nhắc', not_ready: 'Chưa tới lúc chuyển', no_room: 'Chưa có phòng phù hợp' };

/** QL-24, QL-25: theo dõi khách đang cân nhắc để liên hệ lại. */
export default async function Interested({ searchParams }: { searchParams: { ok?: string; loi?: string; xem?: string } }) {
  const ctx = await requireStaff();
  const showClosed = searchParams.xem === 'da-dong';
  const [rows, rooms] = await Promise.all([listInterested(ctx, showClosed), listStaffRooms(ctx)]);
  const list = showClosed ? rows.filter((r) => r.closed_at) : rows;
  const stale = (d: string | null) => !d || Date.now() - new Date(d).getTime() > 7 * 86400_000;
  return (
    <main className="staff-body">
      <Head title="Khách quan tâm" back="/quan-ly/tai-khoan" />
      <Flash {...searchParams} />
      <nav className="seg">
        <Link href="/quan-ly/khach" aria-current={!showClosed ? 'true' : undefined}>Đang theo dõi</Link>
        <Link href="/quan-ly/khach?xem=da-dong" aria-current={showClosed ? 'true' : undefined}>Đã đóng</Link>
      </nav>
      {!showClosed && (
        <details className="card">
          <summary style={{ cursor: 'pointer', fontWeight: 700 }}>+ Thêm khách</summary>
          <form action={addInterested} style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
            <div className="form-grid">
              <label className="field">Họ tên<input className="input" name="full_name" maxLength={80} /></label>
              <label className="field">Số điện thoại<input className="input" name="phone" inputMode="tel" /></label>
            </div>
            <label className="field">Phòng quan tâm
              <select className="input" name="room_id" defaultValue=""><option value="">— Chưa chọn —</option>{rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
            </label>
            <label className="field">Lý do chưa thuê
              <select className="input" name="reason" defaultValue="considering">{Object.entries(REASON).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
            </label>
            <label className="field">Nhu cầu<textarea className="input" name="need" rows={2} maxLength={500} placeholder="Ngân sách, khu vực, ngày muốn chuyển…" /></label>
            <Submit>Thêm</Submit>
          </form>
        </details>
      )}
      {list.length ? (
        <div className="list">
          {list.map((r) => (
            <div key={r.id} className="item" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
              <div className="row-line">
                <div className="grow">
                  <b>{r.full_name ?? 'Khách'}{r.phone ? ` · ${r.phone}` : ''}</b>
                  <div className="sub">{r.room?.name ?? 'Chưa chọn phòng'} · {REASON[r.reason ?? ''] ?? '—'}</div>
                </div>
                {!showClosed && stale(r.last_contact_at) && <span className="chip warn">Nên liên hệ lại</span>}
              </div>
              {(r.need || r.note) && <span className="small muted">{[r.need, r.note].filter(Boolean).join(' · ')}</span>}
              <span className="small muted">Liên hệ gần nhất: {r.last_contact_at ? fmtDay(new Date(r.last_contact_at)) : '—'}</span>
              <div className="btn-row">
                {r.phone && <a className="btn btn-sm" href={`tel:${r.phone}`}>Gọi</a>}
                {r.customer_id && <Link className="btn btn-sm" href={`/quan-ly/tin-nhan/${r.customer_id}${r.room ? `?phong=${r.room.id}` : ''}`}>Nhắn tin</Link>}
                {!showClosed ? (
                  <>
                    <form action={updateInterested}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="op" value="contacted" /><Submit className="btn btn-sm">Đã liên hệ hôm nay</Submit></form>
                    <form action={updateInterested}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="op" value="close" /><Submit className="btn btn-sm">Đóng</Submit></form>
                  </>
                ) : (
                  <form action={updateInterested}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="op" value="reopen" /><input type="hidden" name="back" value="/quan-ly/khach?xem=da-dong" /><Submit className="btn btn-sm">Mở lại</Submit></form>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : <div className="empty-box">{showClosed ? 'Chưa có khách nào đã đóng.' : 'Chưa có khách quan tâm. Khi ghi kết quả buổi xem là “Đang cân nhắc”, khách sẽ tự vào đây.'}</div>}
    </main>
  );
}

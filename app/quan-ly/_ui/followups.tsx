import Link from 'next/link';
import type { StaffBooking } from '@/lib/staff/queries';
import { fmtDay, fmtTime } from '@/lib/booking/time';
import { Submit } from '@/app/components/submit';
import { Icon } from '@/app/components/icons';
import { markFollowup } from '../(app)/actions';

const REASON: Record<string, string> = { room_rented: 'Huỷ · phòng đã cho thuê', room_repair: 'Huỷ · phòng đang sửa' };

/** Danh sách khách cần báo vì phòng đổi trạng thái. Có nút gọi / Zalo / nhắn tin và “Đã báo khách”. */
export function FollowupList({ items, back, showRoom = true }: { items: StaffBooking[]; back: string; showRoom?: boolean }) {
  if (!items.length) return null;
  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <h2 className="section-title" style={{ color: 'var(--danger)' }}>Khách cần báo<span className="chip bad">{items.length}</span></h2>
      <span className="small muted">Phòng đổi trạng thái nên lịch của các khách này bị huỷ hoặc tạm hoãn. Gọi / nhắn cho khách rồi bấm “Đã báo khách”.</span>
      <div className="list">
        {items.map((b) => (
          <div key={b.id} className="item" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
            <Link href={`/quan-ly/lich-hen/${b.id}`} style={{ display: 'flex', gap: 12, alignItems: 'center', color: 'inherit', textDecoration: 'none' }}>
              <span className="t">{fmtTime(b.starts_at)}</span>
              <span className="grow">
                <b>{b.customer.full_name ?? 'Khách'}</b>
                <div className="sub">{showRoom ? `${b.room.name} · ` : ''}{fmtDay(b.starts_at)}{b.customer.phone ? ` · ${b.customer.phone}` : ''}</div>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 4 }}>
                  <span className="chip warn">{b.status === 'room_held' ? 'Tạm hoãn · phòng đang giữ' : REASON[b.cancel_kind ?? ''] ?? 'Đã huỷ'}</span>
                  {b.customer.email ? <span className="chip">Đã email khách</span> : <span className="chip bad">Không có email — cần gọi</span>}
                </div>
              </span>
            </Link>
            <div className="btn-row">
              {b.customer.phone && <a className="btn btn-sm btn-primary" href={`tel:${b.customer.phone}`}><Icon name="phone" size={16} />Gọi</a>}
              {b.customer.phone && <a className="btn btn-sm" href={`https://zalo.me/${b.customer.phone.replace(/^\+84/, '0')}`} target="_blank" rel="noreferrer">Zalo</a>}
              <Link className="btn btn-sm" href={`/quan-ly/tin-nhan/${b.customer.id}?phong=${b.room.id}`}>Nhắn tin</Link>
              <form action={markFollowup}>
                <input type="hidden" name="booking_id" value={b.id} /><input type="hidden" name="back" value={back} />
                <Submit className="btn btn-sm">✓ Đã báo khách</Submit>
              </form>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

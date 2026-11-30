import Link from 'next/link';
import { bookingErrorMessage } from '@/lib/booking/errors';
import { Icon } from '@/app/components/icons';

export function Flash({ ok, loi }: { ok?: string; loi?: string }) {
  if (loi) return <p className="error" role="alert">{bookingErrorMessage(loi)}</p>;
  if (ok) return <p className="ok" role="status">{ok.slice(0, 200)}</p>;
  return null;
}

export function Head({ title, back, action }: { title: string; back?: string; action?: React.ReactNode }) {
  return (
    <div className="staff-head">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        {back && <Link className="round" href={back} aria-label="Quay lại"><Icon name="back" size={18} /></Link>}
        <h1 className="h1" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{title}</h1>
      </div>
      {action}
    </div>
  );
}

const STATUS: Record<string, [string, string]> = {
  holding: ['Đang giữ chỗ', 'warn'], confirmed: ['Đã chốt', 'brand'], room_held: ['Tạm hoãn · phòng đang giữ', 'warn'],
  viewed: ['Đã xem', 'ok'], no_show: ['Vắng mặt', 'bad'], cancelled: ['Đã huỷ', ''],
};
export function StatusChip({ status }: { status: string }) {
  const [t, c] = STATUS[status] ?? [status, ''];
  return <span className={`chip ${c}`}>{t}</span>;
}

export const ROOM_STATUS: Record<string, [string, string]> = {
  trong: ['Còn trống', 'ok'], dang_giu: ['Đang giữ', 'warn'], da_thue: ['Đã thuê', ''], dang_sua: ['Đang sửa', 'bad'],
};
export function RoomChip({ status }: { status: string }) {
  const [t, c] = ROOM_STATUS[status] ?? [status, ''];
  return <span className={`chip ${c}`}>{t}</span>;
}

export const VIEW_RESULT: Record<string, string> = { liked: 'Ưng, muốn thuê', considering: 'Đang cân nhắc', not_liked: 'Không ưng', no_show: 'Vắng mặt' };
export const CALL_RESULT: Record<string, string> = { confirmed: 'Khách xác nhận đi', no_answer: 'Không nghe máy', reschedule: 'Khách muốn đổi giờ', cancel: 'Khách huỷ' };

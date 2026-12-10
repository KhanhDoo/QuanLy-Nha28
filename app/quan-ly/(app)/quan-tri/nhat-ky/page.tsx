import Link from 'next/link';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { fmtDay, fmtTime, fmtDate } from '@/lib/booking/time';
import { Head } from '../../../_ui/bits';

export const metadata = { title: 'Nhật ký thao tác' };
export const dynamic = 'force-dynamic';

const ACTION: Record<string, string> = {
  staff_login: 'Đăng nhập', staff_login_code_sent: 'Gửi mã đăng nhập', staff_login_locked: 'Bị khoá do nhập sai mã', staff_login_denied: 'Email không có quyền thử đăng nhập',
  booking_call: 'Ghi cuộc gọi', booking_viewing: 'Ghi kết quả xem', booking_cancel: 'Huỷ lịch', booking_approve: 'Xác nhận lịch khách từng vắng',
  booking_create_for_customer: 'Đặt giúp khách', booking_auto_no_show: 'Tự ghi vắng mặt', room_status: 'Đổi trạng thái phòng',
  room_link_on: 'Bật đường dẫn', room_link_off: 'Tắt đường dẫn', room_update: 'Sửa thông tin phòng', room_create: 'Tạo phòng', room_delete: 'Xoá phòng', room_photos_add: 'Thêm ảnh',
  slots_add: 'Thêm lịch rảnh', slot_remove: 'Gỡ lịch rảnh', staff_add: 'Thêm quản lý', staff_update: 'Sửa quyền', staff_revoke: 'Thu hồi quyền',
  staff_reactivate: 'Cấp lại quyền', staff_revoke_other_sessions: 'Đăng xuất thiết bị khác', telegram_linked: 'Kết nối Telegram',
};
const STATUS: Record<string, string> = { trong: 'Còn trống', dang_giu: 'Đang giữ', da_thue: 'Đã thuê', dang_sua: 'Đang sửa' };

function describe(action: string, d: Record<string, unknown>): string {
  if (action === 'room_status') return `${STATUS[d.from as string] ?? d.from} → ${STATUS[d.to as string] ?? d.to}`;
  if (action === 'booking_call' || action === 'booking_viewing') return String(d.result ?? '');
  if (action === 'room_delete') return `${d.name ?? ''}${d.bookings ? ` · ${d.bookings} lịch cũ` : ''}`;
  if (action === 'slots_add') return `${d.count} giờ`;
  if (action === 'booking_cancel') return String(d.reason ?? '');
  if (action === 'staff_login_denied' || action === 'staff_add') return String(d.email ?? '');
  return '';
}

/** QL-04: ai làm gì, lúc nào — đặc biệt các thao tác đổi trạng thái phòng. */
export default async function AuditLog({ searchParams }: { searchParams: { loai?: string } }) {
  const db = createSupabaseAdmin();
  let q = db.from('audit_log').select('id, action, entity, entity_id, detail, created_at, staff:staff(full_name, email)').order('created_at', { ascending: false }).limit(200);
  if (searchParams.loai === 'phong') q = q.in('action', ['room_status', 'room_link_on', 'room_link_off', 'room_update', 'room_create']);
  if (searchParams.loai === 'dang-nhap') q = q.like('action', 'staff_login%');
  const { data } = await q;
  const rows = (data ?? []) as unknown as { id: number; action: string; entity: string | null; entity_id: string | null; detail: Record<string, unknown>; created_at: string; staff: { full_name: string | null; email: string } | null }[];
  return (
    <main className="staff-body">
      <Head title="Nhật ký" back="/quan-ly/tai-khoan" />
      <nav className="seg">
        <Link href="/quan-ly/quan-tri/nhat-ky" aria-current={!searchParams.loai ? 'true' : undefined}>Tất cả</Link>
        <Link href="/quan-ly/quan-tri/nhat-ky?loai=phong" aria-current={searchParams.loai === 'phong' ? 'true' : undefined}>Phòng</Link>
        <Link href="/quan-ly/quan-tri/nhat-ky?loai=dang-nhap" aria-current={searchParams.loai === 'dang-nhap' ? 'true' : undefined}>Đăng nhập</Link>
      </nav>
      {rows.length ? (
        <div className="list">
          {rows.map((r) => {
            const d = new Date(r.created_at);
            const href = r.entity === 'booking' && r.entity_id ? `/quan-ly/lich-hen/${r.entity_id}` : r.entity === 'room' && r.entity_id ? `/quan-ly/phong/${r.entity_id}` : null;
            const body = (
              <>
                <span className="grow">
                  <b>{ACTION[r.action] ?? r.action}</b>
                  <div className="sub">{r.staff ? (r.staff.full_name ?? r.staff.email) : 'Hệ thống'}{describe(r.action, r.detail) ? ` · ${describe(r.action, r.detail)}` : ''}</div>
                </span>
                <span className="small muted" style={{ whiteSpace: 'nowrap' }}>{fmtTime(d)} {fmtDate(d)}</span>
              </>
            );
            return href ? <Link key={r.id} className="item" href={href}>{body}</Link> : <div key={r.id} className="item">{body}</div>;
          })}
        </div>
      ) : <div className="empty-box">Chưa có thao tác nào.</div>}
    </main>
  );
}

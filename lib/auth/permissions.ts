import type { Staff } from './types';

/**
 * Bảng phân quyền (QL-01, QL-03, QL-34, QL-35).
 * - view: xem lịch, việc cần làm, khách quan tâm; gọi nhắc, ghi kết quả
 * - manage_bookings: đặt giúp, đổi, huỷ lịch
 * - edit_availability: sửa lịch rảnh
 * - mark_rented: đánh dấu đã thuê, bật / tắt đường dẫn
 * - approve_no_show: xác nhận lịch của khách từng vắng mặt (chỉ chủ nhà)
 * - admin: tab Quản trị (nhân sự, giá & chi phí, nhật ký) — chỉ chủ nhà
 */
export type Permission = 'view' | 'manage_bookings' | 'edit_availability' | 'mark_rented' | 'approve_no_show' | 'admin';

export function can(staff: Staff, assignedRoomIds: string[], perm: Permission, roomId?: string): boolean {
  if (!staff.active) return false;
  if (staff.role === 'owner') return true;
  if (perm === 'admin' || perm === 'approve_no_show') return false;
  if (roomId !== undefined && !assignedRoomIds.includes(roomId)) return false;
  switch (perm) {
    case 'view':
      return true;
    case 'manage_bookings':
      return staff.can_manage_bookings;
    case 'edit_availability':
      return staff.can_edit_availability;
    case 'mark_rented':
      return staff.can_mark_rented;
  }
}

export class ForbiddenError extends Error {
  constructor(public perm: Permission) {
    super(`Không có quyền: ${perm}`);
  }
}

export function assertCan(staff: Staff, assignedRoomIds: string[], perm: Permission, roomId?: string): void {
  if (!can(staff, assignedRoomIds, perm, roomId)) throw new ForbiddenError(perm);
}

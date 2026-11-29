import 'server-only';
import type { StaffContext } from '@/lib/auth/staff-login';
import { can, type Permission } from '@/lib/auth/permissions';

export const NO_ROOM = '00000000-0000-0000-0000-000000000000';

/** Phòng người này được xem: null = tất cả (chủ nhà), mảng = phòng được giao (QL-03). */
export const roomScope = (ctx: StaffContext): string[] | null => (ctx.staff.role === 'owner' ? null : ctx.roomIds.length ? ctx.roomIds : [NO_ROOM]);

export const allowed = (ctx: StaffContext, perm: Permission, roomId?: string) => can(ctx.staff, ctx.roomIds, perm, roomId);

/** Lỗi thiếu bảng / cột / hàm: cơ sở dữ liệu chưa chạy file nâng cấp. */
export function isSchemaMissing(e: { code?: string; message?: string } | null | undefined): boolean {
  if (!e) return false;
  return ['42703', '42883', '42P01', 'PGRST202', 'PGRST204', 'PGRST200'].includes(e.code ?? '') || /does not exist|schema cache/i.test(e.message ?? '');
}

export class UpgradeRequiredError extends Error {
  constructor() { super('UPGRADE_REQUIRED'); }
}

export function must<T>(r: { data: T; error: { code?: string; message: string } | null }): T {
  if (r.error) {
    if (isSchemaMissing(r.error)) throw new UpgradeRequiredError();
    throw new Error(r.error.message);
  }
  return r.data;
}

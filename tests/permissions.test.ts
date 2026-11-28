import { describe, expect, it } from 'vitest';
import { can } from '@/lib/auth/permissions';
import { makeStaff } from './memory-repo';

describe('Bảng phân quyền (QL-01, QL-03, QL-34, QL-35)', () => {
  const owner = makeStaff({ role: 'owner' });
  const mgr = makeStaff({ can_mark_rented: false });

  it('chủ nhà làm được mọi việc ở mọi phòng', () => {
    for (const p of ['view', 'manage_bookings', 'edit_availability', 'mark_rented', 'approve_no_show', 'admin'] as const) {
      expect(can(owner, [], p, 'bat-ky')).toBe(true);
    }
  });

  it('quản lý chỉ làm việc ở phòng được giao', () => {
    expect(can(mgr, ['p1'], 'view', 'p1')).toBe(true);
    expect(can(mgr, ['p1'], 'view', 'p2')).toBe(false);
    expect(can(mgr, ['p1'], 'manage_bookings', 'p2')).toBe(false);
  });

  it('quản lý không vào được Quản trị và không xác nhận lịch khách từng vắng mặt', () => {
    expect(can(mgr, ['p1'], 'admin')).toBe(false);
    expect(can(mgr, ['p1'], 'approve_no_show', 'p1')).toBe(false);
  });

  it('quyền đánh dấu đã thuê cấp riêng cho từng quản lý', () => {
    expect(can(mgr, ['p1'], 'mark_rented', 'p1')).toBe(false);
    expect(can(makeStaff({ can_mark_rented: true }), ['p1'], 'mark_rented', 'p1')).toBe(true);
  });

  it('tắt quyền đặt giúp / sửa lịch rảnh thì không làm được', () => {
    const m = makeStaff({ can_manage_bookings: false, can_edit_availability: false });
    expect(can(m, ['p1'], 'manage_bookings', 'p1')).toBe(false);
    expect(can(m, ['p1'], 'edit_availability', 'p1')).toBe(false);
  });

  it('nhân sự bị thu hồi quyền thì không làm được gì', () => {
    expect(can(makeStaff({ role: 'owner', active: false }), [], 'view')).toBe(false);
  });
});

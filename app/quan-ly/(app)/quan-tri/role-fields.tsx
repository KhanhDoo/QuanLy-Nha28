'use client';

import { useState } from 'react';

/** Chọn vai trò khi thêm người: Quản lý (chọn phòng + quyền) hoặc Đồng chủ nhà (toàn quyền, không cần chọn). */
export function RoleFields({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<'manager' | 'owner'>('manager');
  return (
    <>
      <div className="field">Vai trò
        <div className="seg" role="radiogroup" style={{ marginTop: 4 }}>
          {([['manager', 'Quản lý'], ['owner', 'Đồng chủ nhà']] as const).map(([v, t]) => (
            <label key={v} aria-current={role === v ? 'true' : undefined} style={{ cursor: 'pointer' }}>
              <input type="radio" name="role" value={v} checked={role === v} onChange={() => setRole(v)} style={{ position: 'absolute', opacity: 0, pointerEvents: 'none' }} />{t}
            </label>
          ))}
        </div>
      </div>
      {role === 'owner'
        ? <p className="note" style={{ margin: 0 }}><b>Đồng chủ nhà</b> có toàn quyền như bạn: mọi phòng, giá & chi phí, xác nhận khách từng vắng mặt, nhân sự, nhật ký, danh sách khách hàng. Chỉ thêm người cùng quản lý nhà.</p>
        : children}
    </>
  );
}

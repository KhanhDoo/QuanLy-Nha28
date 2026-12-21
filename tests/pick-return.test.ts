import { describe, expect, it } from 'vitest';
import { cleanDay, cleanSlotId, pickReturnPath } from '@/lib/booking/pick-return';
import { safeNextPath } from '@/lib/safe-redirect';

const id = '3f2b8c1e-9a4d-4e6f-8b7a-1c2d3e4f5a6b';

describe('US-DATLICH-01 · chọn giờ rồi mới đăng nhập', () => {
  it('AC-DATLICH-01.3 đường quay lại giữ đúng ngày và giờ đã chọn', () => {
    const p = pickReturnPath('phong-101', '2026-12-25', id);
    expect(p).toBe(`/p/phong-101/chon-gio?ngay=2026-12-25&gio=${id}`);
    expect(safeNextPath(p)).toBe(p); // đi qua bộ lọc chuyển hướng an toàn
  });
  it('AC-DATLICH-01.3 bỏ giá trị lạ, không chèn tham số hay đường dẫn ngoài', () => {
    expect(pickReturnPath('phong-101', '2026-12-25&x=1', 'abc')).toBe('/p/phong-101/chon-gio');
    expect(pickReturnPath('phong-101', null, id.toUpperCase())).toBe(`/p/phong-101/chon-gio?gio=${id}`);
    expect(pickReturnPath('//evil.com', '2026-12-25', id)).toBe('/');
    expect(pickReturnPath('../quan-ly', null, null)).toBe('/');
  });
  it('AC-DATLICH-01.3 kiểm tra ngày và mã giờ', () => {
    expect(cleanDay('2026-12-25')).toBe('2026-12-25');
    expect(cleanDay('25/12/2026')).toBeNull();
    expect(cleanSlotId(undefined)).toBeNull();
    expect(cleanSlotId(`${id}x`)).toBeNull();
  });
});

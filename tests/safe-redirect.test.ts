import { describe, expect, it } from 'vitest';
import { safeNextPath } from '@/lib/safe-redirect';

describe('Chuyển hướng sau đăng nhập', () => {
  it('chỉ cho phép đường dẫn nội bộ', () => {
    expect(safeNextPath('/quan-ly/xac-nhan')).toBe('/quan-ly/xac-nhan');
    expect(safeNextPath('https://lua-dao.vn')).toBe('/');
    expect(safeNextPath('//lua-dao.vn')).toBe('/');
    expect(safeNextPath('/\\lua-dao.vn')).toBe('/');
    expect(safeNextPath(null, '/x')).toBe('/x');
  });
});

import { describe, expect, it } from 'vitest';
import { maskPhone, toE164, toLocal } from '@/lib/phone';

describe('số điện thoại', () => {
  it('chuẩn hoá về +84', () => {
    expect(toE164('0912 345 678')).toBe('+84912345678');
    expect(toE164('+84912345678')).toBe('+84912345678');
    expect(toE164('84912345678')).toBe('+84912345678');
    expect(toE164('0212345678')).toBeNull(); // không phải di động
    expect(toE164('12345')).toBeNull();
  });
  it('đổi về dạng 0… và che số', () => {
    expect(toLocal('84912345678')).toBe('0912345678');
    expect(toLocal('+84912345678')).toBe('0912345678');
    expect(maskPhone('0912345678')).toBe('0912•••678');
  });
});

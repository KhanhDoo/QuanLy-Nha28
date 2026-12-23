import { expect, it } from 'vitest';
import { withoutPromo } from '@/lib/home';

it('mô tả gửi Google và mạng xã hội không kèm dòng ưu đãi nhập tay', () => {
  expect(withoutPromo('Căn hộ yên tĩnh.\n🎁 Giảm 500k/tháng cho khách cọc trước 15/1/2027.\n• Phòng 25 m²')).toBe('Căn hộ yên tĩnh.\n• Phòng 25 m²');
  expect(withoutPromo(null)).toBe('');
});

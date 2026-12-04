import { describe, expect, it } from 'vitest';
import { approvalDeadline } from '@/lib/booking/approval';
import { fmtDateTime } from '@/lib/booking/time';

const vn = (s: string) => new Date(`${s}+07:00`);
const far = vn('2026-12-20T15:00:00');

describe('hạn chủ nhà xác nhận (BR-26)', () => {
  it('trong giờ làm việc: +2 giờ', () => expect(fmtDateTime(approvalDeadline(vn('2026-12-07T10:15:00'), far))).toBe('12:15 07/12/2026'));
  it('gần cuối ngày: phần còn lại sang 08:00 hôm sau', () => expect(fmtDateTime(approvalDeadline(vn('2026-12-07T20:30:00'), far))).toBe('09:30 08/12/2026'));
  it('đặt ban đêm: tính từ 08:00 sáng', () => expect(fmtDateTime(approvalDeadline(vn('2026-12-07T23:10:00'), far))).toBe('10:00 08/12/2026'));
  it('không muộn hơn 2 giờ trước giờ xem', () => expect(fmtDateTime(approvalDeadline(vn('2026-12-07T10:00:00'), vn('2026-12-07T14:00:00')))).toBe('12:00 07/12/2026'));
  it('giờ xem sát (đặt giúp): hạn = 2 giờ trước giờ xem', () => expect(fmtDateTime(approvalDeadline(vn('2026-12-07T10:00:00'), vn('2026-12-07T13:00:00')))).toBe('11:00 07/12/2026'));
});

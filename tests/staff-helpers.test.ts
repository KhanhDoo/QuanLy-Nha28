import { describe, expect, it } from 'vitest';
import { todoGroup } from '@/lib/staff/todo';
import { monthGrid, monthRange, parseMonth, shiftMonth, vnDateTime } from '@/lib/staff/calendar';
import { dayKey } from '@/lib/booking/time';

const now = new Date('2026-12-01T01:00:00Z'); // 08:00 VN
const at = (h: number) => new Date(now.getTime() + h * 3600_000);
const base = { status: 'confirmed', needs_owner_approval: false, call_attempts: 0, call_result: null };

describe('Việc cần làm', () => {
  it('xếp nhóm đúng', () => {
    expect(todoGroup({ ...base, starts_at: at(-0.5) }, now, false)).toBe('result');
    expect(todoGroup({ ...base, starts_at: at(1) }, now, false)).toBe('call');
    expect(todoGroup({ ...base, starts_at: at(1), call_result: 'confirmed' }, now, false)).toBe('upcoming');
    expect(todoGroup({ ...base, starts_at: at(1), call_result: 'no_answer', call_attempts: 3 }, now, false)).toBe('upcoming');
    expect(todoGroup({ ...base, starts_at: at(5) }, now, false)).toBe('upcoming');
    expect(todoGroup({ ...base, starts_at: at(5), needs_owner_approval: true }, now, true)).toBe('approve');
    expect(todoGroup({ ...base, starts_at: at(5), needs_owner_approval: true }, now, false)).toBe('upcoming');
    expect(todoGroup({ ...base, status: 'cancelled', starts_at: at(5) }, now, true)).toBeNull();
  });
});

describe('Lịch tháng', () => {
  it('lưới tháng 12/2026 bắt đầu thứ Ba', () => {
    const g = monthGrid(2026, 12);
    expect(g[0]).toEqual([null, '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06']);
    expect(g.flat().filter(Boolean)).toHaveLength(31);
  });
  it('khoảng tháng theo giờ VN', () => {
    const r = monthRange(2026, 12);
    expect(dayKey(r.from)).toBe('2026-12-01');
    expect(dayKey(new Date(r.to.getTime() - 1))).toBe('2026-12-31');
  });
  it('đọc tháng, chuyển tháng, ghép giờ', () => {
    expect(parseMonth('2027-01', now)).toEqual({ y: 2027, m: 1 });
    expect(parseMonth('rác', now)).toEqual({ y: 2026, m: 12 });
    expect(shiftMonth(2026, 12, 1)).toEqual({ y: 2027, m: 1 });
    expect(vnDateTime('2026-12-03', '09:30')!.toISOString()).toBe('2026-12-03T02:30:00.000Z');
    expect(vnDateTime('x', '09:30')).toBeNull();
  });
});

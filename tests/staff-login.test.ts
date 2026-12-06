import { describe, expect, it, beforeEach } from 'vitest';
import { startChallenge, verifyChallenge, validateSession, type Deps } from '@/lib/auth/staff-login';
import { memoryRepo, makeStaff } from './memory-repo';

const SECRET = 'x'.repeat(40);
const USER = '11111111-1111-1111-1111-111111111111';

function setup(staffOver = {}) {
  const staff = makeStaff(staffOver);
  const mem = memoryRepo([staff]);
  const sent: { to: string; text: string }[] = [];
  let now = new Date('2026-11-28T08:00:00Z');
  const deps: Deps = {
    repo: mem.repo, secret: SECRET, now: () => now,
    email: { async send(m) { sent.push({ to: m.to, text: m.text }); } },
  };
  const lastCode = () => /(\d{6})/.exec(sent[sent.length - 1].text)![1];
  const advance = (ms: number) => { now = new Date(now.getTime() + ms); };
  return { staff, mem, sent, deps, lastCode, advance };
}

describe('Đăng nhập quản lý (QL-02, QL-30, QL-31)', () => {
  it('chặn email chưa được cấp quyền và email chưa xác minh', async () => {
    const t = setup();
    expect(await startChallenge(t.deps, { userId: USER, email: 'la@gmail.com', emailVerified: true })).toMatchObject({ ok: false, reason: 'not_allowed' });
    expect(await startChallenge(t.deps, { userId: USER, email: 'quanly@gmail.com', emailVerified: false })).toMatchObject({ ok: false, reason: 'not_allowed' });
    expect(t.sent).toHaveLength(0);
  });

  it('chặn nhân sự đã bị thu hồi quyền', async () => {
    const t = setup({ active: false });
    expect(await startChallenge(t.deps, { userId: USER, email: 'quanly@gmail.com', emailVerified: true })).toMatchObject({ ok: false });
  });

  it('gửi mã tới email, nhập đúng thì tạo phiên và gắn tài khoản Google', async () => {
    const t = setup();
    expect(await startChallenge(t.deps, { userId: USER, email: 'QuanLy@gmail.com', emailVerified: true })).toMatchObject({ ok: true });
    expect(t.sent[0].to).toBe('quanly@gmail.com');
    const r = await verifyChallenge(t.deps, { userId: USER, code: t.lastCode(), remember: true });
    expect(r.ok).toBe(true);
    expect(t.staff.user_id).toBe(USER);
    expect(t.mem.challenges[0].consumed_at).not.toBeNull();
  });

  it('mã không dùng lại được lần thứ hai', async () => {
    const t = setup();
    await startChallenge(t.deps, { userId: USER, email: 'quanly@gmail.com', emailVerified: true });
    const code = t.lastCode();
    await verifyChallenge(t.deps, { userId: USER, code, remember: false });
    expect(await verifyChallenge(t.deps, { userId: USER, code, remember: false })).toMatchObject({ ok: false, reason: 'expired' });
  });

  it('mã hết hạn sau 10 phút', async () => {
    const t = setup();
    await startChallenge(t.deps, { userId: USER, email: 'quanly@gmail.com', emailVerified: true });
    t.advance(10 * 60 * 1000 + 1);
    expect(await verifyChallenge(t.deps, { userId: USER, code: t.lastCode(), remember: false })).toMatchObject({ ok: false, reason: 'expired' });
  });

  it('sai 5 lần thì khoá 15 phút, kể cả khi sau đó nhập đúng', async () => {
    const t = setup();
    await startChallenge(t.deps, { userId: USER, email: 'quanly@gmail.com', emailVerified: true });
    const good = t.lastCode();
    const bad = good === '000000' ? '111111' : '000000';
    for (let i = 1; i <= 4; i++) {
      expect(await verifyChallenge(t.deps, { userId: USER, code: bad, remember: false })).toMatchObject({ reason: 'wrong', remaining: 5 - i });
    }
    expect(await verifyChallenge(t.deps, { userId: USER, code: bad, remember: false })).toMatchObject({ reason: 'locked' });
    expect(await verifyChallenge(t.deps, { userId: USER, code: good, remember: false })).toMatchObject({ reason: 'locked' });
    expect(await startChallenge(t.deps, { userId: USER, email: 'quanly@gmail.com', emailVerified: true })).toMatchObject({ reason: 'locked' });
    expect(t.mem.audits.some((a) => a.action === 'staff_login_locked')).toBe(true);
  });

  it('gửi mã tối đa 3 lần mỗi giờ', async () => {
    const t = setup();
    for (let i = 0; i < 3; i++) {
      expect(await startChallenge(t.deps, { userId: USER, email: 'quanly@gmail.com', emailVerified: true })).toMatchObject({ ok: true });
    }
    expect(await startChallenge(t.deps, { userId: USER, email: 'quanly@gmail.com', emailVerified: true })).toMatchObject({ reason: 'too_many' });
    t.advance(61 * 60 * 1000);
    expect(await startChallenge(t.deps, { userId: USER, email: 'quanly@gmail.com', emailVerified: true })).toMatchObject({ ok: true });
  });

  it('mã đã dùng để đăng nhập thành công không tính vào giới hạn gửi lại (đăng nhập thêm thiết bị)', async () => {
    const t = setup();
    for (let i = 0; i < 3; i++) {
      expect(await startChallenge(t.deps, { userId: USER, email: 'quanly@gmail.com', emailVerified: true })).toMatchObject({ ok: true });
      expect(await verifyChallenge(t.deps, { userId: USER, code: t.lastCode(), remember: true })).toMatchObject({ ok: true });
      t.advance(60_000);
    }
    expect(await startChallenge(t.deps, { userId: USER, email: 'quanly@gmail.com', emailVerified: true })).toMatchObject({ ok: true });
  });

  it('một email quản lý không dùng được với tài khoản Google khác', async () => {
    const t = setup({ user_id: '22222222-2222-2222-2222-222222222222' });
    expect(await startChallenge(t.deps, { userId: USER, email: 'quanly@gmail.com', emailVerified: true })).toMatchObject({ reason: 'not_allowed' });
  });

  it('từ chối mã không đúng định dạng', async () => {
    const t = setup();
    expect(await verifyChallenge(t.deps, { userId: USER, code: '12ab', remember: false })).toMatchObject({ reason: 'invalid_format' });
  });
});

describe('Phiên đăng nhập (QL-31, QL-32)', () => {
  let t: ReturnType<typeof setup>;
  let token: string;
  beforeEach(async () => {
    t = setup();
    await startChallenge(t.deps, { userId: USER, email: 'quanly@gmail.com', emailVerified: true });
    const r = await verifyChallenge(t.deps, { userId: USER, code: t.lastCode(), remember: true });
    if (!r.ok) throw new Error('không đăng nhập được');
    token = r.token;
  });

  it('phiên hợp lệ trả về nhân sự và phòng được giao', async () => {
    t.mem.staffRooms[t.staff.id] = ['room-1'];
    const ctx = await validateSession(t.deps, { token, userId: USER });
    expect(ctx?.staff.id).toBe(t.staff.id);
    expect(ctx?.roomIds).toEqual(['room-1']);
  });

  it('không nhận phiên của tài khoản Google khác hoặc token sai', async () => {
    expect(await validateSession(t.deps, { token, userId: 'khac' })).toBeNull();
    expect(await validateSession(t.deps, { token: 'sai', userId: USER })).toBeNull();
  });

  it('chỉ lưu bản băm của token', () => {
    expect(t.mem.sessions[0].token_hash).not.toBe(token);
  });

  it('không dùng 7 ngày thì tự đăng xuất', async () => {
    t.advance(7 * 24 * 60 * 60 * 1000 + 1000);
    expect(await validateSession(t.deps, { token, userId: USER })).toBeNull();
  });

  it('dùng đều đặn thì phiên kéo dài tới 30 ngày rồi hết hạn', async () => {
    for (let d = 0; d < 29; d++) {
      t.advance(24 * 60 * 60 * 1000);
      expect(await validateSession(t.deps, { token, userId: USER })).not.toBeNull();
    }
    t.advance(2 * 24 * 60 * 60 * 1000);
    expect(await validateSession(t.deps, { token, userId: USER })).toBeNull();
  });

  it('chủ nhà thu hồi quyền hoặc đăng xuất mọi thiết bị thì phiên mất hiệu lực ngay', async () => {
    await t.deps.repo.revokeSessionsForStaff(t.staff.id, new Date());
    expect(await validateSession(t.deps, { token, userId: USER })).toBeNull();
  });

  it('nhân sự bị tắt (active = false) thì phiên mất hiệu lực', async () => {
    t.staff.active = false;
    expect(await validateSession(t.deps, { token, userId: USER })).toBeNull();
  });

  it('không ghi nhớ thiết bị thì phiên chỉ 12 giờ', async () => {
    const t2 = setup();
    await startChallenge(t2.deps, { userId: USER, email: 'quanly@gmail.com', emailVerified: true });
    const r = await verifyChallenge(t2.deps, { userId: USER, code: t2.lastCode(), remember: false });
    if (!r.ok) throw new Error();
    t2.advance(12 * 60 * 60 * 1000 + 1);
    expect(await validateSession(t2.deps, { token: r.token, userId: USER })).toBeNull();
  });
});

describe('gửi email lỗi', () => {
  it('không tính lần gửi lỗi vào giới hạn 3 lần/giờ', async () => {
    const { deps, mem, staff } = setup();
    const failing: Deps = { ...deps, email: { async send() { throw new Error('resend down'); } } };
    for (let i = 0; i < 5; i++) {
      await expect(startChallenge(failing, { userId: USER, email: staff.email, emailVerified: true })).rejects.toThrow();
    }
    expect(mem.challenges).toHaveLength(0);
    const r = await startChallenge(deps, { userId: USER, email: staff.email, emailVerified: true });
    expect(r.ok).toBe(true);
  });
});

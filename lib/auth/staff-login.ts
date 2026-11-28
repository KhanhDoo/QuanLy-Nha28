import {
  CODE_TTL_MS, LOCK_MS, MAX_ATTEMPTS, MAX_SENDS_PER_HOUR, SESSION_DEFAULT_MS, SESSION_IDLE_MS, SESSION_REMEMBER_MS,
  generateCode, hashCode, hashToken, isSixDigits, newSessionToken, safeEqualHex,
} from './codes';
import type { EmailSender, Staff, StaffAuthRepo } from './types';

export interface Deps {
  repo: StaffAuthRepo;
  email: EmailSender;
  secret: string;
  now?: () => Date;
}

const clock = (d: Deps) => (d.now ? d.now() : new Date());

export type StartResult =
  | { ok: true; staff: Staff }
  | { ok: false; reason: 'not_allowed' | 'too_many' | 'locked'; until?: Date };

/**
 * Bước 2 của đăng nhập quản lý (QL-02): Google đã xác nhận tài khoản, giờ gửi mã 6 số tới email đó.
 * Chỉ nhận email đã được Google xác minh và có trong danh sách chủ nhà cấp quyền.
 */
export async function startChallenge(
  d: Deps,
  input: { userId: string; email: string | null | undefined; emailVerified: boolean },
): Promise<StartResult> {
  const now = clock(d);
  if (!input.email || !input.emailVerified) return { ok: false, reason: 'not_allowed' };

  const staff = await d.repo.findActiveStaffByEmail(input.email.toLowerCase());
  if (!staff) {
    await d.repo.audit({ action: 'staff_login_denied', detail: { email: input.email.toLowerCase() } });
    return { ok: false, reason: 'not_allowed' };
  }
  // Một email quản lý chỉ gắn với một tài khoản Google.
  if (staff.user_id && staff.user_id !== input.userId) return { ok: false, reason: 'not_allowed' };

  const latest = await d.repo.latestChallenge(input.userId);
  if (latest?.locked_until && latest.locked_until > now) {
    return { ok: false, reason: 'locked', until: latest.locked_until };
  }
  const sentLastHour = await d.repo.countChallengesSince(input.userId, new Date(now.getTime() - 60 * 60 * 1000));
  if (sentLastHour >= MAX_SENDS_PER_HOUR) return { ok: false, reason: 'too_many' };

  const code = generateCode();
  const challengeId = await d.repo.createChallenge({
    staff_id: staff.id,
    user_id: input.userId,
    code_hash: hashCode(code, input.userId, d.secret),
    expires_at: new Date(now.getTime() + CODE_TTL_MS),
    created_at: now,
  });
  try {
    await d.email.send({
      to: staff.email,
      subject: `Mã xác nhận đăng nhập Nhà 28: ${code}`,
      text:
        `Mã xác nhận của bạn là ${code}. Mã hết hạn sau 10 phút.\n\n` +
        `Nếu bạn không vừa đăng nhập trang quản lý Nhà 28, hãy bỏ qua email này và báo cho chủ nhà.`,
    });
  } catch (e) {
    // Email không đi được thì mã này vô dụng: xoá đi để không tính vào giới hạn 3 lần/giờ.
    await d.repo.deleteChallenge(challengeId).catch(() => undefined);
    throw e;
  }
  await d.repo.audit({ actor_staff_id: staff.id, action: 'staff_login_code_sent' });
  return { ok: true, staff };
}

export type VerifyResult =
  | { ok: true; token: string; expiresAt: Date; staff: Staff }
  | { ok: false; reason: 'expired' | 'locked' | 'invalid_format' | 'not_allowed'; until?: Date }
  | { ok: false; reason: 'wrong'; remaining: number };

/** Kiểm tra mã 6 số; đúng thì tạo phiên đăng nhập (QL-30, QL-31). */
export async function verifyChallenge(
  d: Deps,
  input: { userId: string; code: string; remember: boolean; userAgent?: string | null },
): Promise<VerifyResult> {
  const now = clock(d);
  const code = input.code.trim();
  if (!isSixDigits(code)) return { ok: false, reason: 'invalid_format' };

  const ch = await d.repo.latestChallenge(input.userId);
  if (!ch || ch.consumed_at) return { ok: false, reason: 'expired' };
  if (ch.locked_until && ch.locked_until > now) return { ok: false, reason: 'locked', until: ch.locked_until };
  if (ch.expires_at <= now) return { ok: false, reason: 'expired' };

  if (!safeEqualHex(hashCode(code, input.userId, d.secret), ch.code_hash)) {
    const attempts = ch.attempts + 1;
    if (attempts >= MAX_ATTEMPTS) {
      const until = new Date(now.getTime() + LOCK_MS);
      await d.repo.updateChallenge(ch.id, { attempts, locked_until: until });
      await d.repo.audit({ actor_staff_id: ch.staff_id, action: 'staff_login_locked', detail: { until: until.toISOString() } });
      return { ok: false, reason: 'locked', until };
    }
    await d.repo.updateChallenge(ch.id, { attempts });
    return { ok: false, reason: 'wrong', remaining: MAX_ATTEMPTS - attempts };
  }

  const staff = await d.repo.findStaffById(ch.staff_id);
  if (!staff || !staff.active) return { ok: false, reason: 'not_allowed' };

  await d.repo.updateChallenge(ch.id, { consumed_at: now });
  if (!staff.user_id) await d.repo.linkStaffUser(staff.id, input.userId);

  const token = newSessionToken();
  const expiresAt = new Date(now.getTime() + (input.remember ? SESSION_REMEMBER_MS : SESSION_DEFAULT_MS));
  await d.repo.createSession({
    staff_id: staff.id,
    user_id: input.userId,
    token_hash: hashToken(token),
    remember: input.remember,
    user_agent: input.userAgent?.slice(0, 300) ?? null,
    created_at: now,
    expires_at: expiresAt,
    last_seen_at: now,
  });
  await d.repo.audit({ actor_staff_id: staff.id, action: 'staff_login', detail: { remember: input.remember } });
  return { ok: true, token, expiresAt, staff: { ...staff, user_id: staff.user_id ?? input.userId } };
}

export interface StaffContext {
  staff: Staff;
  roomIds: string[];
  sessionId: string;
}

/**
 * Kiểm tra phiên đăng nhập quản lý cho mỗi yêu cầu: phiên còn hạn, chưa bị thu hồi, không bỏ trống quá
 * 7 ngày, đúng tài khoản Google đang đăng nhập, và nhân sự vẫn còn quyền (QL-31, QL-32).
 */
export async function validateSession(
  d: Pick<Deps, 'repo' | 'now'>,
  input: { token: string | undefined; userId: string | undefined },
): Promise<StaffContext | null> {
  if (!input.token || !input.userId) return null;
  const now = d.now ? d.now() : new Date();
  const s = await d.repo.findSessionByTokenHash(hashToken(input.token));
  if (!s || s.revoked_at) return null;
  if (s.user_id !== input.userId) return null;
  if (s.expires_at <= now) return null;
  if (now.getTime() - s.last_seen_at.getTime() > SESSION_IDLE_MS) return null;
  const staff = await d.repo.findStaffById(s.staff_id);
  if (!staff || !staff.active || staff.user_id !== input.userId) return null;
  // Ghi nhận lần dùng gần nhất, không quá 1 lần mỗi phút.
  if (now.getTime() - s.last_seen_at.getTime() > 60_000) await d.repo.touchSession(s.id, now);
  const roomIds = staff.role === 'owner' ? [] : await d.repo.listRoomIdsForStaff(staff.id);
  return { staff, roomIds, sessionId: s.id };
}

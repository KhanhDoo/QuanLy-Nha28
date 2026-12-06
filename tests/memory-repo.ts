import { randomUUID } from 'node:crypto';
import type { AuditEntry, LoginChallenge, Staff, StaffAuthRepo, StaffSession } from '@/lib/auth/types';

/** Bộ dữ liệu trong bộ nhớ, dùng cho kiểm thử. */
export function memoryRepo(staff: Staff[]) {
  const challenges: LoginChallenge[] = [];
  const sessions: StaffSession[] = [];
  const audits: AuditEntry[] = [];
  const staffRooms: Record<string, string[]> = {};
  const repo: StaffAuthRepo = {
    async findActiveStaffByEmail(email) { return staff.find((s) => s.email === email && s.active) ?? null; },
    async findStaffById(id) { return staff.find((s) => s.id === id) ?? null; },
    async countChallengesSince(userId, since) { return challenges.filter((c) => c.user_id === userId && c.created_at >= since && !c.consumed_at).length; },
    async latestChallenge(userId) {
      return challenges.filter((c) => c.user_id === userId).sort((a, b) => +b.created_at - +a.created_at)[0] ?? null;
    },
    async createChallenge(c) { const id = randomUUID(); challenges.push({ ...c, id, attempts: 0, locked_until: null, consumed_at: null }); return id; },
    async deleteChallenge(id) { const i = challenges.findIndex((c) => c.id === id); if (i >= 0) challenges.splice(i, 1); },
    async updateChallenge(id, patch) { Object.assign(challenges.find((c) => c.id === id)!, patch); },
    async linkStaffUser(staffId, userId) { const s = staff.find((x) => x.id === staffId)!; if (!s.user_id) s.user_id = userId; },
    async createSession(s) { sessions.push({ ...s, id: randomUUID(), revoked_at: null }); },
    async findSessionByTokenHash(h) { return sessions.find((s) => s.token_hash === h) ?? null; },
    async touchSession(id, now) { sessions.find((s) => s.id === id)!.last_seen_at = now; },
    async revokeSession(id, now) { sessions.find((s) => s.id === id)!.revoked_at = now; },
    async revokeSessionsForStaff(staffId, now) { sessions.filter((s) => s.staff_id === staffId).forEach((s) => (s.revoked_at = now)); },
    async listRoomIdsForStaff(staffId) { return staffRooms[staffId] ?? []; },
    async audit(e) { audits.push(e); },
  };
  return { repo, challenges, sessions, audits, staffRooms };
}

export function makeStaff(over: Partial<Staff> = {}): Staff {
  return {
    id: randomUUID(), email: 'quanly@gmail.com', full_name: 'Quản lý A', role: 'manager',
    can_manage_bookings: true, can_edit_availability: true, can_mark_rented: false, active: true, user_id: null, ...over,
  };
}

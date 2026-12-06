import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { LoginChallenge, Staff, StaffAuthRepo, StaffSession } from '@/lib/auth/types';

const STAFF_COLS = 'id,email,full_name,role,can_manage_bookings,can_edit_availability,can_mark_rented,active,user_id';

function must<T>(r: { data: T; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message);
  return r.data;
}

const toChallenge = (r: Record<string, unknown>): LoginChallenge => ({
  id: r.id as string,
  staff_id: r.staff_id as string,
  user_id: r.user_id as string,
  code_hash: r.code_hash as string,
  expires_at: new Date(r.expires_at as string),
  attempts: r.attempts as number,
  locked_until: r.locked_until ? new Date(r.locked_until as string) : null,
  consumed_at: r.consumed_at ? new Date(r.consumed_at as string) : null,
  created_at: new Date(r.created_at as string),
});

const toSession = (r: Record<string, unknown>): StaffSession => ({
  id: r.id as string,
  staff_id: r.staff_id as string,
  user_id: r.user_id as string,
  token_hash: r.token_hash as string,
  remember: r.remember as boolean,
  user_agent: (r.user_agent as string) ?? null,
  created_at: new Date(r.created_at as string),
  expires_at: new Date(r.expires_at as string),
  last_seen_at: new Date(r.last_seen_at as string),
  revoked_at: r.revoked_at ? new Date(r.revoked_at as string) : null,
});

const iso = (d: Date | null | undefined) => (d ? d.toISOString() : d);

export function supabaseStaffAuthRepo(db: SupabaseClient): StaffAuthRepo {
  return {
    async findActiveStaffByEmail(email) {
      const r = await db.from('staff').select(STAFF_COLS)
        .ilike('email', email.trim().replace(/[\\%_]/g, '\\$&')).eq('active', true).maybeSingle(); // không phân biệt hoa thường
      return (must(r) as Staff | null) ?? null;
    },
    async findStaffById(id) {
      const r = await db.from('staff').select(STAFF_COLS).eq('id', id).maybeSingle();
      return (must(r) as Staff | null) ?? null;
    },
    async countChallengesSince(userId, since) {
      const r = await db.from('staff_login_challenges').select('id', { count: 'exact', head: true })
        .eq('user_id', userId).gte('created_at', since.toISOString()).is('consumed_at', null); // mã đã dùng để đăng nhập thành công không tính
      if (r.error) throw new Error(r.error.message);
      return r.count ?? 0;
    },
    async latestChallenge(userId) {
      const r = await db.from('staff_login_challenges').select('*').eq('user_id', userId)
        .order('created_at', { ascending: false }).limit(1).maybeSingle();
      const row = must(r);
      return row ? toChallenge(row) : null;
    },
    async createChallenge(c) {
      const row = must(await db.from('staff_login_challenges').insert({
        staff_id: c.staff_id, user_id: c.user_id, code_hash: c.code_hash,
        expires_at: c.expires_at.toISOString(), created_at: c.created_at.toISOString(),
      }).select('id').single()) as { id: string };
      return row.id;
    },
    async deleteChallenge(id) {
      must(await db.from('staff_login_challenges').delete().eq('id', id));
    },
    async updateChallenge(id, patch) {
      must(await db.from('staff_login_challenges').update({
        ...(patch.attempts !== undefined && { attempts: patch.attempts }),
        ...(patch.locked_until !== undefined && { locked_until: iso(patch.locked_until) }),
        ...(patch.consumed_at !== undefined && { consumed_at: iso(patch.consumed_at) }),
      }).eq('id', id));
    },
    async linkStaffUser(staffId, userId) {
      must(await db.from('staff').update({ user_id: userId }).eq('id', staffId).is('user_id', null));
    },
    async createSession(s) {
      must(await db.from('staff_sessions').insert({
        staff_id: s.staff_id, user_id: s.user_id, token_hash: s.token_hash, remember: s.remember,
        user_agent: s.user_agent, created_at: s.created_at.toISOString(), expires_at: s.expires_at.toISOString(),
        last_seen_at: s.last_seen_at.toISOString(),
      }));
    },
    async findSessionByTokenHash(tokenHash) {
      const r = await db.from('staff_sessions').select('*').eq('token_hash', tokenHash).maybeSingle();
      const row = must(r);
      return row ? toSession(row) : null;
    },
    async touchSession(id, now) {
      must(await db.from('staff_sessions').update({ last_seen_at: now.toISOString() }).eq('id', id));
    },
    async revokeSession(id, now) {
      must(await db.from('staff_sessions').update({ revoked_at: now.toISOString() }).eq('id', id));
    },
    async revokeSessionsForStaff(staffId, now) {
      must(await db.from('staff_sessions').update({ revoked_at: now.toISOString() })
        .eq('staff_id', staffId).is('revoked_at', null));
    },
    async listRoomIdsForStaff(staffId) {
      const r = await db.from('staff_rooms').select('room_id').eq('staff_id', staffId);
      return (must(r) as { room_id: string }[]).map((x) => x.room_id);
    },
    async audit(e) {
      must(await db.from('audit_log').insert({
        actor_staff_id: e.actor_staff_id ?? null, action: e.action, entity: e.entity ?? null,
        entity_id: e.entity_id ?? null, detail: e.detail ?? {},
      }));
    },
  };
}

export type StaffRole = 'owner' | 'manager';

export interface Staff {
  id: string;
  email: string;
  full_name: string | null;
  role: StaffRole;
  can_manage_bookings: boolean;
  can_edit_availability: boolean;
  can_mark_rented: boolean;
  active: boolean;
  user_id: string | null;
}

export interface LoginChallenge {
  id: string;
  staff_id: string;
  user_id: string;
  code_hash: string;
  expires_at: Date;
  attempts: number;
  locked_until: Date | null;
  consumed_at: Date | null;
  created_at: Date;
}

export interface StaffSession {
  id: string;
  staff_id: string;
  user_id: string;
  token_hash: string;
  remember: boolean;
  user_agent: string | null;
  created_at: Date;
  expires_at: Date;
  last_seen_at: Date;
  revoked_at: Date | null;
}

export interface AuditEntry {
  actor_staff_id?: string | null;
  action: string;
  entity?: string;
  entity_id?: string;
  detail?: Record<string, unknown>;
}

/** Truy cập dữ liệu cho phần đăng nhập quản lý. Bản thật dùng Supabase, bản kiểm thử dùng bộ nhớ. */
export interface StaffAuthRepo {
  findActiveStaffByEmail(email: string): Promise<Staff | null>;
  findStaffById(id: string): Promise<Staff | null>;
  /** Số mã đã gửi từ `since` mà CHƯA dùng để đăng nhập (giới hạn gửi lại). */
  countChallengesSince(userId: string, since: Date): Promise<number>;
  latestChallenge(userId: string): Promise<LoginChallenge | null>;
  createChallenge(c: Omit<LoginChallenge, 'id' | 'attempts' | 'locked_until' | 'consumed_at'>): Promise<string>;
  deleteChallenge(id: string): Promise<void>;
  updateChallenge(id: string, patch: Partial<Pick<LoginChallenge, 'attempts' | 'locked_until' | 'consumed_at'>>): Promise<void>;
  linkStaffUser(staffId: string, userId: string): Promise<void>;
  createSession(s: Omit<StaffSession, 'id' | 'revoked_at'>): Promise<void>;
  findSessionByTokenHash(tokenHash: string): Promise<StaffSession | null>;
  touchSession(id: string, now: Date): Promise<void>;
  revokeSession(id: string, now: Date): Promise<void>;
  revokeSessionsForStaff(staffId: string, now: Date): Promise<void>;
  listRoomIdsForStaff(staffId: string): Promise<string[]>;
  audit(entry: AuditEntry): Promise<void>;
}

/** Gửi email — một mô-đun riêng để sau này đổi kênh dễ dàng (D-06). */
export interface EmailSender {
  send(msg: { to: string; subject: string; text: string; html?: string }): Promise<void>;
}

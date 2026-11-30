/** Xếp lịch vào nhóm "Việc cần làm" (QL-33). Hàm thuần, dễ kiểm thử. */
export interface TodoInput {
  status: string;
  starts_at: Date;
  needs_owner_approval: boolean;
  call_attempts: number;
  call_result: string | null;
}
export type TodoGroup = 'approve' | 'result' | 'call' | 'upcoming';

export const CALL_WINDOW_MS = 2 * 60 * 60 * 1000; // hiện việc "gọi nhắc" từ 2 giờ trước giờ xem
export const CALL_DUE_MS = 75 * 60 * 1000; // tới hạn gọi (≈ trước 1 giờ, QL-12)

const ACTIVE = new Set(['confirmed', 'room_held']);

export function todoGroup(b: TodoInput, now: Date, isOwner: boolean): TodoGroup | null {
  if (!ACTIVE.has(b.status)) return null;
  const lead = b.starts_at.getTime() - now.getTime();
  if (lead <= 0) return 'result';
  if (b.status === 'room_held') return 'upcoming'; // tạm hoãn vì phòng đang giữ: chưa cần gọi nhắc
  if (b.needs_owner_approval && isOwner) return 'approve';
  const callDone = b.call_result === 'confirmed' || (b.call_result === 'no_answer' && b.call_attempts >= 3);
  if (lead <= CALL_WINDOW_MS && !callDone) return 'call';
  return 'upcoming';
}

export const callDue = (b: TodoInput, now: Date) => b.starts_at.getTime() - now.getTime() <= CALL_DUE_MS;

import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';

/** Quy tắc đăng nhập quản lý (QL-30, QL-31). */
export const CODE_TTL_MS = 10 * 60 * 1000; // mã hết hạn sau 10 phút
export const MAX_ATTEMPTS = 5; // nhập sai 5 lần thì khoá
export const LOCK_MS = 15 * 60 * 1000; // khoá 15 phút
export const MAX_SENDS_PER_HOUR = 3; // gửi lại tối đa 3 lần / giờ
export const SESSION_REMEMBER_MS = 30 * 24 * 60 * 60 * 1000; // "Ghi nhớ thiết bị" 30 ngày
export const SESSION_DEFAULT_MS = 12 * 60 * 60 * 1000; // không ghi nhớ: 12 giờ
export const SESSION_IDLE_MS = 7 * 24 * 60 * 60 * 1000; // không dùng 7 ngày thì tự đăng xuất

/** Mã 6 chữ số, sinh bằng nguồn ngẫu nhiên an toàn. */
export function generateCode(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, '0');
}

/** Băm mã kèm user id, để mã của người này không dùng được cho người khác. */
export function hashCode(code: string, userId: string, secret: string): string {
  if (!secret || secret.length < 32) throw new Error('STAFF_CODE_SECRET phải dài ít nhất 32 ký tự');
  return createHmac('sha256', secret).update(`${userId}:${code}`).digest('hex');
}

export function safeEqualHex(a: string, b: string): boolean {
  const ba = Buffer.from(a, 'hex');
  const bb = Buffer.from(b, 'hex');
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

/** Mã phiên đăng nhập trả cho trình duyệt; trong cơ sở dữ liệu chỉ lưu bản băm. */
export function newSessionToken(): string {
  return randomBytes(32).toString('base64url');
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function isSixDigits(code: string): boolean {
  return /^\d{6}$/.test(code);
}

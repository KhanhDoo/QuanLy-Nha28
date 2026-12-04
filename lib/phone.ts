/** Số điện thoại Việt Nam: người dùng gõ 0912 345 678 / +84912345678 / 84912345678. */
export function toE164(raw: string): string | null {
  const d = raw.replace(/[\s.()-]/g, '');
  const m = /^(?:\+?84|0)([35789]\d{8})$/.exec(d);
  return m ? `+84${m[1]}` : null;
}
/** "+84912345678" hoặc "84912345678" (Supabase) → "0912345678" (cách lưu trong hồ sơ khách). */
export function toLocal(e164: string | null | undefined): string | null {
  if (!e164) return null;
  const m = /^\+?84(\d{9})$/.exec(e164.replace(/\s/g, ''));
  return m ? `0${m[1]}` : null;
}
export const maskPhone = (local: string) => local.replace(/^(\d{4})\d{3}(\d{3})$/, '$1•••$2');

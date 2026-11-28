/** Chỉ cho phép chuyển hướng về đường dẫn nội bộ, chặn chuyển sang trang web khác. */
export function safeNextPath(next: string | null | undefined, fallback = '/'): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return fallback;
  return next;
}

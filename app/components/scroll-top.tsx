'use client';

import { useEffect } from 'react';

/** Sau khi gửi biểu mẫu ở cuối trang, Next.js có thể giữ nguyên vị trí cuộn: đưa khách về đầu màn mới. */
export function ScrollTop() {
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, []);
  return null;
}

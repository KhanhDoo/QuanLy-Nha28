'use client';

import { useEffect } from 'react';

/** Sau khi gửi biểu mẫu ở cuối trang, Next.js giữ nguyên vị trí cuộn: đưa khách về đầu màn mới. `on` đổi thì cuộn lại. */
export function ScrollTop({ on }: { on?: string }) {
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [on]);
  return null;
}

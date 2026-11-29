import { waitUntil } from '@vercel/functions';

/**
 * Chạy việc phụ (gửi email, Telegram) sau khi đã trả trang cho người dùng, để thao tác không phải chờ.
 * Trên Vercel, waitUntil giữ hàm sống tới khi việc xong; chạy trên máy thì việc vẫn chạy bình thường.
 */
export function inBackground(label: string, task: () => Promise<unknown>) {
  const p = task().catch((e) => console.error(`[nền] ${label} lỗi`, e));
  try {
    waitUntil(p);
  } catch {
    /* ngoài Vercel: bỏ qua */
  }
}

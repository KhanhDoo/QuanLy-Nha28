import type { EmailSender } from '@/lib/auth/types';

/**
 * Mô-đun gửi email (D-03, D-06). Có RESEND_API_KEY thì gửi thật qua Resend; không có thì in ra
 * dòng lệnh để chạy thử trên máy. Đổi sang dịch vụ khác chỉ cần thay file này.
 */
export function createEmailSender(env: NodeJS.ProcessEnv = process.env): EmailSender {
  const key = env.RESEND_API_KEY;
  const from = env.EMAIL_FROM || 'Nhà 28 <onboarding@resend.dev>';
  if (!key) {
    return {
      async send(msg) {
        console.info(`[email:dev] tới ${msg.to} · ${msg.subject}\n${msg.text}`);
      },
    };
  }
  return {
    async send(msg) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, to: [msg.to], subject: msg.subject, text: msg.text, html: msg.html }),
      });
      if (!res.ok) {
        const body = (await res.text().catch(() => '')).slice(0, 300);
        let detail = body;
        try { detail = (JSON.parse(body) as { message?: string }).message ?? body; } catch { /* giữ nguyên */ }
        throw new EmailError(`Gửi email thất bại (${res.status}): ${body}`, res.status, detail);
      }
    },
  };
}

export class EmailError extends Error {
  constructor(message: string, readonly status: number, readonly detail = '') {
    super(message);
    this.name = 'EmailError';
  }
}

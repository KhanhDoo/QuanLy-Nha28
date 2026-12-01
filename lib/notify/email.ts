import nodemailer from 'nodemailer';
import type { EmailSender } from '@/lib/auth/types';

/**
 * Mô-đun gửi email (D-03, D-06). Thứ tự ưu tiên:
 *  1. GMAIL_USER + GMAIL_APP_PASSWORD: gửi qua Gmail của chủ nhà (miễn phí, ~500 email/ngày, gửi được tới mọi địa chỉ,
 *     không cần tên miền riêng) — dùng tạm khi chưa có tên miền.
 *  2. RESEND_API_KEY: gửi qua Resend (cần xác minh tên miền để gửi tới mọi địa chỉ).
 *  3. Không có gì: in ra dòng lệnh (chạy thử trên máy).
 */
export function createEmailSender(env: NodeJS.ProcessEnv = process.env): EmailSender {
  const gmailUser = env.GMAIL_USER?.trim();
  const gmailPass = env.GMAIL_APP_PASSWORD?.replace(/\s/g, '');
  if (gmailUser && gmailPass) {
    const transport = nodemailer.createTransport({ service: 'gmail', auth: { user: gmailUser, pass: gmailPass } });
    const name = env.EMAIL_FROM_NAME?.trim() || 'Nhà 28';
    return {
      async send(msg) {
        try {
          await transport.sendMail({ from: { name, address: gmailUser }, to: msg.to, subject: msg.subject, text: msg.text, html: msg.html });
        } catch (e) {
          const err = e as { responseCode?: number; message?: string };
          const detail = err.responseCode === 535 ? 'Gmail từ chối đăng nhập: kiểm tra GMAIL_USER và Mật khẩu ứng dụng (16 ký tự).' : (err.message ?? 'Gmail lỗi');
          throw new EmailError(`Gửi email qua Gmail thất bại: ${err.message}`, err.responseCode ?? 500, detail);
        }
      },
    };
  }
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

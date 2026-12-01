import { describe, expect, it } from 'vitest';
import { createEmailSender } from '@/lib/notify/email';

describe('chọn kênh gửi email', () => {
  it('không cấu hình gì thì chỉ in ra log, không lỗi', async () => {
    await expect(createEmailSender({} as NodeJS.ProcessEnv).send({ to: 'a@b.c', subject: 's', text: 't' })).resolves.toBeUndefined();
  });
  it('có Gmail thì dùng Gmail (sai mật khẩu → báo lỗi rõ ràng)', async () => {
    const s = createEmailSender({ GMAIL_USER: 'x@gmail.com', GMAIL_APP_PASSWORD: 'abcd efgh ijkl mnop' } as unknown as NodeJS.ProcessEnv);
    await expect(s.send({ to: 'a@b.c', subject: 's', text: 't' })).rejects.toThrow(/Gmail/);
  }, 20000);
});

import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth/server';
import { CodeForm } from './code-form';

export const metadata: Metadata = { title: 'Xác nhận đăng nhập' };

const MSG: Record<string, string> = {
  too_many: 'Đã gửi 3 mã chưa dùng trong 1 giờ. Dùng mã gần nhất trong email (kiểm tra cả Spam) hoặc thử lại sau ít phút.',
  locked: 'Nhập sai quá 5 lần nên đang tạm khoá 15 phút (tính từ lần nhập sai cuối). Chủ nhà có thể mở khoá sớm.',
};

function maskEmail(email: string) {
  const [name, domain] = email.split('@');
  return `${name.slice(0, 2)}${'•'.repeat(Math.max(1, name.length - 2))}@${domain}`;
}

export default async function Page({ searchParams }: { searchParams: { loi?: string } }) {
  const user = await currentUser();
  if (!user?.email) redirect('/quan-ly/dang-nhap');
  return (
    <main className="page">
      <h1 className="h1">Nhập mã xác nhận</h1>
      <p className="muted" style={{ margin: 0 }}>
        Google đã xác nhận tài khoản <b style={{ color: 'var(--ink)' }}>{maskEmail(user.email)}</b>. Mã 6 số vừa được gửi tới
        email này và hết hạn sau 10 phút.
      </p>
      {searchParams.loi && MSG[searchParams.loi] && <p className="error">{MSG[searchParams.loi]}</p>}
      <CodeForm />
      <p className="note">
        Thiết bị mới phải nhập mã; sau đó thiết bị được ghi nhớ 30 ngày. Nhập sai 5 lần sẽ khoá 15 phút. Chủ nhà có thể thu hồi quyền và đăng xuất mọi thiết
        bị của bạn.
      </p>
    </main>
  );
}

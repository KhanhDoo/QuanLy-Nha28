import type { Metadata } from 'next';
import { customerSignIn } from '@/app/khach-actions';
import { safeNextPath } from '@/lib/safe-redirect';

export const metadata: Metadata = { title: 'Đăng nhập để đặt lịch' };

export default function Page({ searchParams }: { searchParams: { next?: string; loi?: string } }) {
  const next = safeNextPath(searchParams.next, '/lich-hen');
  return (
    <main className="page">
      <h1 className="h1">Đăng nhập để đặt lịch</h1>
      <p className="muted" style={{ margin: 0 }}>Lịch hẹn và thông báo được gửi tới email của bạn.</p>
      {searchParams.loi && <p className="error">Không đăng nhập được với Google. Vui lòng thử lại.</p>}
      <form action={customerSignIn}>
        <input type="hidden" name="next" value={next} />
        <button className="btn" type="submit">Đăng nhập bằng Google</button>
      </form>
      <p className="note">Bản demo dùng đăng nhập Google. Bản chính thức sẽ xác thực số điện thoại bằng mã OTP.</p>
    </main>
  );
}

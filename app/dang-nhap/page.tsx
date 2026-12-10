import Link from 'next/link';
import { TrackEvent } from '@/app/components/track-event';
import type { Metadata } from 'next';
import { customerSignIn } from '@/app/khach-actions';
import { safeNextPath } from '@/lib/safe-redirect';
import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth/server';

export const metadata: Metadata = { title: 'Đăng nhập để đặt lịch' };

export const dynamic = 'force-dynamic';

export default async function Page({ searchParams }: { searchParams: { next?: string; loi?: string } }) {
  const next = safeNextPath(searchParams.next, '/lich-hen');
  if (await currentUser()) redirect(next);
  return (
    <main className="page">
      <TrackEvent name="login_viewed" props={{ next: searchParams.next ?? null }} />
      <h1 className="h1">Đăng nhập để đặt lịch</h1>
      <p className="muted" style={{ margin: 0 }}>Đăng nhập một lần để đặt, đổi hoặc huỷ lịch xem phòng.</p>
      {searchParams.loi && <p className="error">Không đăng nhập được với Google. Vui lòng thử lại.</p>}
      <a className="btn btn-primary" href={`/dang-nhap/telegram/bat-dau?next=${encodeURIComponent(next)}`}>✈️ Tiếp tục với Telegram</a>
      {process.env.SMS_LOGIN_ENABLED === '1' && <Link className="btn" href={`/dang-nhap/so-dien-thoai?next=${encodeURIComponent(next)}`}>📱 Nhận mã qua SMS</Link>}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--ink-subtle)', fontSize: 13 }}><hr className="hr" style={{ flex: 1 }} />hoặc<hr className="hr" style={{ flex: 1 }} /></div>
      <form action={customerSignIn}>
        <input type="hidden" name="next" value={next} />
        <button className="btn" type="submit">Tiếp tục với Google</button>
      </form>
      <p className="note">Đăng nhập bằng Telegram: bạn chỉ cần bấm chia sẻ số điện thoại, không cần nhập mã. Quản lý dùng số này để gọi hoặc nhắn Zalo nhắc lịch xem phòng.</p>
    </main>
  );
}

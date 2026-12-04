import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getTgLogin, tgLoginUrl, TG_LOGIN_COOKIE } from '@/lib/auth/telegram-login';
import { safeNextPath } from '@/lib/safe-redirect';
import { Icon } from '@/app/components/icons';
import { Waiter } from './waiter';

export const metadata: Metadata = { title: 'Đăng nhập bằng Telegram' };
export const dynamic = 'force-dynamic';

export default async function Page({ searchParams }: { searchParams: { next?: string } }) {
  const next = safeNextPath(searchParams.next, '/lich-hen');
  const row = await getTgLogin(cookies().get(TG_LOGIN_COOKIE)?.value);
  if (!row || row.used_at || new Date(row.expires_at) < new Date()) redirect(`/dang-nhap/telegram/bat-dau?next=${encodeURIComponent(next)}`);
  return (
    <main className="page">
      <Link className="round" href={`/dang-nhap?next=${encodeURIComponent(next)}`} aria-label="Quay lại"><Icon name="back" size={18} /></Link>
      <div>
        <h1 className="h1">Đăng nhập bằng Telegram</h1>
        <p className="muted" style={{ margin: '6px 0 0' }}>Xác nhận số điện thoại của bạn qua Telegram, miễn phí và không cần mã.</p>
      </div>
      <ol className="steps" style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 6 }}>
        <li>Bấm <b>Mở Telegram</b> rồi bấm <b>Bắt đầu</b> (Start).</li>
        <li>Bấm nút <b>📱 Chia sẻ số điện thoại</b> mà bot hiện ra.</li>
        <li>Quay lại trang này, bạn sẽ được đăng nhập tự động.</li>
      </ol>
      <a className="btn btn-primary" href={tgLoginUrl(row.token)} target="_blank" rel="noreferrer">✈️ Mở Telegram</a>
      <Waiter next={next} />
      <p className="small muted" style={{ margin: 0 }}>Bạn cũng sẽ nhận nhắc lịch xem phòng qua Telegram. Quản lý dùng số này để gọi hoặc nhắn Zalo cho bạn.</p>
    </main>
  );
}

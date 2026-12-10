import Link from 'next/link';
import { requireStaff } from '@/lib/auth/server';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { allowed } from '@/lib/staff/scope';
import { telegramEnabled } from '@/lib/notify/telegram';
import { Submit } from '@/app/components/submit';
import { Icon } from '@/app/components/icons';
import { Flash, Head } from '../../_ui/bits';
import { revokeMySessions, unlinkTelegram } from '../actions';
import { TelegramConnect } from './telegram-connect';
import { signOut } from '../../actions';

export const metadata = { title: 'Khác' };
export const dynamic = 'force-dynamic';

export default async function More({ searchParams }: { searchParams: { ok?: string; loi?: string } }) {
  const ctx = await requireStaff();
  const { data: me } = await createSupabaseAdmin().from('staff').select('telegram_chat_id').eq('id', ctx.staff.id).maybeSingle();
  const links: [string, string, string, boolean][] = [
    ['/quan-ly/khach', 'Khách quan tâm', 'users', true],
    ['/quan-ly/dat-giup', 'Đặt lịch giúp khách', 'plus', allowed(ctx, 'manage_bookings')],
    ['/quan-ly/quan-tri/toa-nha', 'Tòa nhà & trang chủ', 'home', allowed(ctx, 'admin')],
    ['/quan-ly/quan-tri/nguon-khach', 'Nguồn khách: Facebook, Zalo…', 'chart', allowed(ctx, 'admin')],
    ['/quan-ly/quan-tri/khach-hang', 'Khách hàng: danh sách & lịch sử', 'user', allowed(ctx, 'admin')],
    ['/quan-ly/quan-tri', 'Quản trị: nhân sự & quyền', 'shield', allowed(ctx, 'admin')],
    ['/quan-ly/quan-tri/nhat-ky', 'Nhật ký thao tác', 'list', allowed(ctx, 'admin')],
    ['/quan-ly/quan-tri/cai-dat', 'Cài đặt Telegram & việc tự động', 'bolt', allowed(ctx, 'admin')],
  ];
  return (
    <main className="staff-body">
      <Head title="Khác" />
      <Flash {...searchParams} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div className="round" style={{ width: 48, height: 48, borderRadius: 24 }}><Icon name="user" /></div>
        <div><b>{ctx.staff.full_name ?? ctx.staff.email}</b><div className="small muted">{ctx.staff.role === 'owner' ? 'Chủ nhà' : 'Quản lý'} · {ctx.staff.email}</div></div>
      </div>
      <div className="list">
        {links.filter((l) => l[3]).map(([href, t, icon]) => (
          <Link key={href} className="item" href={href}><Icon name={icon} size={20} /><span className="grow">{t}</span><Icon name="chev" size={18} /></Link>
        ))}
      </div>

      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="row-line">
          <div><b>Telegram</b><span className="small muted">Nhận báo lịch mới, lịch huỷ, nhắc gọi khách và trả lời tin nhắn ngay trên Telegram.</span></div>
          <span className={`chip ${me?.telegram_chat_id ? 'ok' : ''}`}>{me?.telegram_chat_id ? 'Đã kết nối' : 'Chưa kết nối'}</span>
        </div>
        {!telegramEnabled() ? <span className="small muted">Chủ nhà chưa cài bot Telegram (Khác → Cài đặt).</span>
          : me?.telegram_chat_id ? (
            <form action={unlinkTelegram}><Submit className="btn btn-sm">Ngắt kết nối</Submit></form>
          ) : (
            <TelegramConnect />
          )}
      </section>

      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <b>Bảo mật</b>
        <form action={revokeMySessions}><Submit className="btn btn-sm">Đăng xuất các thiết bị khác</Submit></form>
        <form action={signOut}><Submit className="btn btn-sm btn-danger">Đăng xuất thiết bị này</Submit></form>
      </section>
    </main>
  );
}

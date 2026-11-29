import Link from 'next/link';
import { requireStaff } from '@/lib/auth/server';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { listThreads } from '@/lib/staff/queries';
import { fmtDay, fmtTime, dayKey } from '@/lib/booking/time';
import { telegramEnabled } from '@/lib/notify/telegram';
import { Icon } from '@/app/components/icons';
import { AutoRefresh } from '@/app/components/auto-refresh';
import { Head } from '../../_ui/bits';

export const metadata = { title: 'Tin nhắn' };
export const dynamic = 'force-dynamic';

/** QL-26: tin nhắn khách gửi từ trang phòng. Trả lời ở đây hoặc ngay trên Telegram. */
export default async function Threads() {
  const ctx = await requireStaff();
  const [threads, me] = await Promise.all([
    listThreads(ctx),
    createSupabaseAdmin().from('staff').select('telegram_chat_id').eq('id', ctx.staff.id).maybeSingle(),
  ]);
  const today = dayKey(new Date());
  return (
    <main className="staff-body">
      <AutoRefresh every={20} />
      <Head title="Tin nhắn" />
      {!me.data?.telegram_chat_id && telegramEnabled() && (
        <p className="note" style={{ margin: 0 }}>Kết nối Telegram ở <Link href="/quan-ly/tai-khoan">Khác → Tài khoản</Link> để nhận và trả lời tin nhắn ngay trên điện thoại.</p>
      )}
      {threads.length ? (
        <div className="list">
          {threads.map((t) => (
            <Link key={`${t.customer_id}:${t.room_id}`} className="item" href={`/quan-ly/tin-nhan/${t.customer_id}${t.room_id ? `?phong=${t.room_id}` : ''}`}>
              <span className="grow">
                <b>{t.name ?? 'Khách'}{t.room ? <span className="muted" style={{ fontWeight: 400 }}> · {t.room}</span> : null}</b>
                <div className="sub" style={{ fontWeight: t.unread ? 700 : 400, color: t.unread ? 'var(--ink)' : undefined }}>{t.from === 'staff' ? 'Bạn: ' : ''}{t.last}</div>
              </span>
              <span className="small muted">{dayKey(t.last_at) === today ? fmtTime(t.last_at) : fmtDay(t.last_at).split(', ')[1]}</span>
              {t.unread > 0 && <span className="badge">{t.unread}</span>}
              <Icon name="chev" size={18} />
            </Link>
          ))}
        </div>
      ) : <div className="empty-box">Chưa có tin nhắn. Khách nhắn từ trang phòng (nút “Nhắn quản lý”) sẽ hiện ở đây.</div>}
    </main>
  );
}

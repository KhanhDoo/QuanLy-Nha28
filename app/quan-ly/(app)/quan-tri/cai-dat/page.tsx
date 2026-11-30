import { fmtDateTime } from '@/lib/booking/time';
import Link from 'next/link';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { telegramEnabled } from '@/lib/notify/telegram';
import { Submit } from '@/app/components/submit';
import { Flash, Head } from '../../../_ui/bits';
import { setupTelegramWebhook } from '../../actions';

export const metadata = { title: 'Cài đặt' };
export const dynamic = 'force-dynamic';

export default async function Settings({ searchParams }: { searchParams: { ok?: string; loi?: string } }) {
  const { data: meta } = await createSupabaseAdmin().from('app_meta').select('key, value, updated_at').in('key', ['last_cron_tick', 'last_cron_result']);
  const tick = meta?.find((m) => m.key === 'last_cron_tick');
  const env = (k: string) => !!process.env[k];
  return (
    <main className="staff-body">
      <Head title="Cài đặt" back="/quan-ly/tai-khoan" />
      <Flash {...searchParams} />
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <b>Bot Telegram</b>
        <ul className="small" style={{ margin: 0, paddingLeft: 18, lineHeight: 1.8 }}>
          <li>TELEGRAM_BOT_TOKEN: {env('TELEGRAM_BOT_TOKEN') ? '✓ đã đặt' : '✗ chưa đặt'}</li>
          <li>TELEGRAM_BOT_USERNAME: {env('TELEGRAM_BOT_USERNAME') ? `✓ @${process.env.TELEGRAM_BOT_USERNAME!.replace(/^@/, '')}` : '✗ chưa đặt'}</li>
          <li>TELEGRAM_WEBHOOK_SECRET: {env('TELEGRAM_WEBHOOK_SECRET') ? '✓ đã đặt' : '✗ chưa đặt'}</li>
        </ul>
        <form action={setupTelegramWebhook}><Submit className="btn btn-sm" disabled={!telegramEnabled()}>Kết nối bot với website</Submit></form>
        <span className="small muted">Bấm một lần sau khi đặt đủ 3 biến trên Vercel. Sau đó mỗi người vào Khác → Kết nối Telegram.</span>
      </section>
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <b>Việc tự động định kỳ</b>
        <span className="small muted">Nhả giữ chỗ quá hạn, nhắc gọi khách trước 1 giờ, email nhắc lịch cho khách, tự ghi vắng mặt, nhắc cập nhật lịch rảnh thứ Bảy, xoá dữ liệu quá 12 tháng.</span>
        <ul className="small" style={{ margin: 0, paddingLeft: 18, lineHeight: 1.8 }}>
          <li>CRON_SECRET: {env('CRON_SECRET') ? '✓ đã đặt' : '✗ chưa đặt'}</li>
          <li>Lần chạy gần nhất: {tick?.value ? fmtDateTime(new Date(tick.value)) : 'chưa chạy lần nào'}</li>
        </ul>
        <span className="small muted">Vercel miễn phí chỉ chạy 1 lần/ngày. Để chạy mỗi 5 phút, làm theo mục “Việc tự động” trong README (dùng Supabase pg_cron, miễn phí).</span>
      </section>
      <Link className="btn btn-sm" href="/kiem-tra">Mở trang kiểm tra cấu hình</Link>
    </main>
  );
}

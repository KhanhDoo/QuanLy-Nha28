import { fmtDateTime } from '@/lib/booking/time';
import { headers } from 'next/headers';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { normalizeSupabaseUrl } from '@/lib/env';
import { redirect } from 'next/navigation';
import { requireStaff } from '@/lib/auth/server';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Kiểm tra cấu hình' };

type Row = { name: string; ok: boolean; note: string };

/** Trang tự kiểm tra cấu hình khi triển khai. Chỉ hiện đúng/sai, không bao giờ in giá trị khoá. */
export default async function Page() {
  const env = process.env;
  // Khi đã có chủ nhà đăng nhập được, trang này chỉ chủ nhà xem; lúc mới cài đặt thì mở để tự kiểm tra.
  if (env.NEXT_PUBLIC_SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
    const { count } = await createSupabaseAdmin().from('staff').select('id', { count: 'exact', head: true }).eq('role', 'owner').not('user_id', 'is', null);
    if ((count ?? 0) > 0) {
      const ctx = await requireStaff();
      if (ctx.staff.role !== 'owner') redirect('/quan-ly');
    }
  }
  const rows: Row[] = [];
  const add = (name: string, ok: boolean, note = '') => rows.push({ name, ok, note });

  const rawUrl = env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  const url = rawUrl ? normalizeSupabaseUrl(rawUrl) : '';
  add('NEXT_PUBLIC_SUPABASE_URL', /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url),
    !rawUrl ? 'Chưa đặt' : url !== rawUrl.trim() ? 'Có đuôi thừa (đã tự cắt) — nên sửa lại cho gọn' : 'Đúng dạng https://xxxx.supabase.co');
  add('NEXT_PUBLIC_SUPABASE_ANON_KEY', (env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '').length > 30, env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'Đã đặt' : 'Chưa đặt');
  add('SUPABASE_SERVICE_ROLE_KEY', (env.SUPABASE_SERVICE_ROLE_KEY ?? '').length > 30, env.SUPABASE_SERVICE_ROLE_KEY ? 'Đã đặt' : 'Chưa đặt');
  const secretLen = (env.STAFF_CODE_SECRET ?? '').length;
  add('STAFF_CODE_SECRET', secretLen >= 32, secretLen ? `Dài ${secretLen} ký tự (cần ≥ 32)` : 'Chưa đặt');
  const gm = !!(env.GMAIL_USER && env.GMAIL_APP_PASSWORD);
  add('Kênh gửi email', true, gm ? `Gmail (${env.GMAIL_USER!.replace(/(.{2}).*(@.*)/, '$1…$2')}) — gửi được tới mọi địa chỉ` : env.RESEND_API_KEY ? 'Resend' : 'Chưa có — email chỉ in ra log');
  const rk = env.RESEND_API_KEY ?? '';
  if (gm) add('Resend', true, 'Không dùng — đang gửi qua Gmail. Khi có tên miền riêng: xoá 2 biến GMAIL_* và xác minh tên miền trên Resend.');
  else add('RESEND_API_KEY', rk.startsWith('re_'), !rk ? 'Chưa đặt — email chỉ in ra log, không gửi thật' : rk.startsWith('re_') ? 'Đúng dạng re_…' : 'Không bắt đầu bằng re_ — dán sai khoá?');
  if (rk.startsWith('re_') && !gm) add('Resend nhận khoá', ...(await checkResendKey(rk)));
  const from = env.EMAIL_FROM ?? '';
  const fromAddr = (from.match(/<([^>]+)>/)?.[1] ?? from).trim();
  const fromOk = !from || (/^[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}$/i.test(fromAddr) && !/@(gmail|yahoo|outlook|hotmail)\./i.test(fromAddr));
  if (!gm) add('EMAIL_FROM', fromOk, !from ? 'Chưa đặt — dùng mặc định onboarding@resend.dev'
    : `Đang là: ${from}` + (fromAddr.endsWith('@resend.dev') ? ' (địa chỉ thử: chỉ gửi được tới email đăng ký Resend)'
      : /@(gmail|yahoo|outlook|hotmail)\./i.test(fromAddr) ? ' — Resend không cho gửi từ Gmail/Yahoo; đổi thành Nhà 28 <onboarding@resend.dev>'
      : !fromOk ? ' — sai định dạng, dùng dạng: Nhà 28 <onboarding@resend.dev>' : ' (tên miền này phải được xác minh trong Resend → Domains)'));
  const h = headers();
  const origin = `${h.get('x-forwarded-proto') ?? 'https'}://${h.get('host')}`;
  const site = (env.NEXT_PUBLIC_SITE_URL ?? '').replace(/\/$/, '');
  add('NEXT_PUBLIC_SITE_URL', site === origin, site ? (site === origin ? 'Khớp địa chỉ đang mở' : `Khác địa chỉ đang mở (${origin})`) : 'Chưa đặt');

  if (url && env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const db = createSupabaseAdmin();
      const rooms = await db.from('rooms').select('id', { count: 'exact', head: true });
      add('Kết nối cơ sở dữ liệu', !rooms.error, rooms.error ? `Lỗi: ${rooms.error.message}` : `Đọc được, có ${rooms.count ?? 0} phòng`);
      const slots = await db.from('availability_slots').select('id', { count: 'exact', head: true });
      add('Khung giờ rảnh', !slots.error && (slots.count ?? 0) > 0, slots.error ? slots.error.message : `${slots.count ?? 0} khung giờ`);
      const owners = await db.from('staff').select('email, user_id').eq('role', 'owner').eq('active', true);
      const list = (owners.data ?? []) as { email: string; user_id: string | null }[];
      const sample = list.filter((o) => o.email === 'email-chu-nha@gmail.com').length;
      const messy = list.filter((o) => o.email !== o.email.trim().toLowerCase()).length;
      const real = list.length - sample;
      const notes = [
        `${real} chủ nhà thật`,
        sample ? 'còn dòng email mẫu "email-chu-nha@gmail.com"' : '',
        messy ? `${messy} email có chữ hoa/khoảng trắng` : '',
        real ? `${list.filter((o) => o.user_id && o.email !== 'email-chu-nha@gmail.com').length} đã gắn tài khoản Google` : 'chưa có email thật — chạy đoạn SQL thêm chủ nhà',
      ].filter(Boolean).join(' · ');
      add('Tài khoản chủ nhà', !owners.error && real > 0 && messy === 0, owners.error ? owners.error.message : notes);
      const meta = await db.from('app_meta').select('value').eq('key', 'schema_version').maybeSingle();
      add('Nâng cấp cơ sở dữ liệu (đợt 3–5)', !meta.error && Number(meta.data?.value ?? 0) >= 3, meta.error ? 'Chưa chạy supabase/nang-cap.sql' : `Phiên bản ${meta.data?.value ?? '?'}`);
      const ch = await db.from('staff_login_challenges').select('created_at').order('created_at', { ascending: false }).limit(1);
      add('Lần tạo mã gần nhất', true, ch.error ? ch.error.message : ch.data?.[0] ? fmtDateTime(new Date(ch.data[0].created_at)) : 'Chưa từng tạo mã (chưa tới được bước gửi email)');
    } catch (e) {
      add('Kết nối cơ sở dữ liệu', false, e instanceof Error ? e.message : 'Lỗi không rõ');
    }
  }

  add('Telegram (không bắt buộc)', true, env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_BOT_USERNAME && env.TELEGRAM_WEBHOOK_SECRET ? 'Đã đặt đủ 3 biến' : 'Chưa cài — bỏ qua được, chỉ mất thông báo Telegram');
  add('CRON_SECRET (việc tự động)', !!env.CRON_SECRET, env.CRON_SECRET ? 'Đã đặt' : 'Chưa đặt — việc tự động định kỳ chưa chạy');
  const sha = env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7);
  return (
    <main className="page">
      <h1 className="h1">Kiểm tra cấu hình</h1>
      <p className="muted" style={{ margin: 0 }}>
        Bản đang chạy: {sha ? `commit ${sha}` : 'không rõ'}{env.VERCEL_GIT_COMMIT_REF ? ` · nhánh ${env.VERCEL_GIT_COMMIT_REF}` : ''}
      </p>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {rows.map((r) => (
          <li key={r.name} style={{ display: 'flex', gap: 10, alignItems: 'baseline' }}>
            <span aria-hidden style={{ fontWeight: 700, color: r.ok ? '#1f7a4d' : '#b42318' }}>{r.ok ? '✓' : '✗'}</span>
            <span><strong>{r.name}</strong> — {r.note}</span>
          </li>
        ))}
      </ul>
      <p className="note">Trang này không hiện giá trị khoá bí mật. Chụp màn hình gửi người hỗ trợ được.</p>
    </main>
  );
}

/** Hỏi Resend khoá có hợp lệ không (không gửi email). Khoá "chỉ gửi" bị từ chối đọc danh sách nhưng vẫn là khoá đúng. */
async function checkResendKey(key: string): Promise<[boolean, string]> {
  try {
    const res = await fetch('https://api.resend.com/domains', { headers: { Authorization: `Bearer ${key}` }, cache: 'no-store' });
    if (res.ok) return [true, 'Khoá hợp lệ'];
    const body = (await res.json().catch(() => ({}))) as { name?: string; message?: string };
    if (body.name === 'restricted_api_key') return [true, 'Khoá hợp lệ (quyền chỉ gửi email)'];
    return [false, `Resend từ chối khoá: ${body.message ?? res.status} — tạo khoá mới và dán lại`];
  } catch {
    return [false, 'Không gọi được Resend'];
  }
}

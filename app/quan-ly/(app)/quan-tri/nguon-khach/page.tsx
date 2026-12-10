import Link from 'next/link';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { isSchemaMissing } from '@/lib/staff/scope';
import { sourceReport, type SourceRow } from '@/lib/attribution';
import { Head } from '../../../_ui/bits';

export const metadata = { title: 'Nguồn khách' };
export const dynamic = 'force-dynamic';

const RANGES: [string, string, number][] = [['', '30 ngày', 30], ['90', '90 ngày', 90], ['365', '1 năm', 365]];
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : '–');

/** Khách đến từ đâu: số lịch hẹn, đã xem, ưng ý theo từng nguồn (Facebook, Instagram, Zalo…). */
export default async function Sources({ searchParams }: { searchParams: { ky?: string } }) {
  const range = RANGES.find((r) => r[0] === (searchParams.ky ?? '')) ?? RANGES[0];
  const since = new Date(Date.now() - range[2] * 86400_000).toISOString();
  const db = createSupabaseAdmin();
  const full = await db.from('bookings').select('status, source, viewing_result, cancel_reason, attribution, customer:customers(first_touch)').gte('created_at', since).limit(5000);
  const missing = isSchemaMissing(full.error);
  const res = missing ? await db.from('bookings').select('status, source, viewing_result, cancel_reason').gte('created_at', since).limit(5000) : full;
  const rows: SourceRow[] = ((res.data ?? []) as unknown as (Omit<SourceRow, 'first_touch' | 'attribution'> & { attribution?: SourceRow['attribution']; customer?: { first_touch: unknown } | null })[])
    .map((r) => ({ ...r, attribution: r.attribution ?? null, first_touch: r.customer?.first_touch ?? null }));
  const stats = sourceReport(rows);
  const total = stats.reduce((n, s) => n + s.bookings, 0);

  return (
    <main className="staff-body">
      <Head title="Nguồn khách" back="/quan-ly/tai-khoan" />
      <nav className="seg">
        {RANGES.map(([k, t]) => (
          <Link key={k} href={k ? `/quan-ly/quan-tri/nguon-khach?ky=${k}` : '/quan-ly/quan-tri/nguon-khach'} aria-current={range[0] === k ? 'true' : undefined}>{t}</Link>
        ))}
      </nav>
      {missing && <p className="small" style={{ color: 'var(--danger)' }}>Cơ sở dữ liệu chưa nâng cấp (bản 13): chưa ghi được nguồn khách. Mọi lịch đang hiện là “Trực tiếp”.</p>}
      {stats.length ? (
        <div className="list">
          {stats.map((s) => {
            const camps = Object.entries(s.campaigns).sort((a, b) => b[1] - a[1]);
            return (
              <div key={s.label} className="item" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 4 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <b>{s.label}</b>
                  <span className="small muted">{s.bookings} lịch · {pct(s.bookings, total)}</span>
                </div>
                <div className="sub">
                  Đã xem {s.viewed} · Ưng ý {s.liked} ({pct(s.liked, s.viewed)}) · Vắng {s.noShow} · Huỷ {s.cancelled}
                  {s.paid ? ` · Từ quảng cáo ${s.paid}` : ''}
                </div>
                {camps.length > 0 && <div className="small muted">Chiến dịch: {camps.slice(0, 5).map(([c, n]) => `${c} (${n})`).join(', ')}</div>}
              </div>
            );
          })}
        </div>
      ) : <p className="muted">Chưa có lịch hẹn trong {range[1]}.</p>}
      <p className="small muted">“Trực tiếp”: khách gõ địa chỉ, mở từ tin nhắn hoặc trình duyệt không cho biết nguồn. Gắn <code>?utm_source=…&amp;utm_campaign=…</code> vào đường dẫn quảng cáo để tách rõ.</p>
    </main>
  );
}

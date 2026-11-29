import Link from 'next/link';
import { requireStaff } from '@/lib/auth/server';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { customerHistory } from '@/lib/staff/queries';
import { fmtDay, fmtTime } from '@/lib/booking/time';
import { Icon } from '@/app/components/icons';
import { Head, StatusChip } from '../../_ui/bits';

export const metadata = { title: 'Tìm khách' };
export const dynamic = 'force-dynamic';

/** Tìm khách theo tên hoặc số điện thoại, xem ngay các lịch của họ (trong phạm vi phòng được giao). */
export default async function Search({ searchParams }: { searchParams: { q?: string } }) {
  const ctx = await requireStaff();
  const q = (searchParams.q ?? '').trim().slice(0, 60);
  let results: { id: string; full_name: string | null; phone: string | null; no_show_count: number; bookings: Awaited<ReturnType<typeof customerHistory>> }[] = [];
  if (q.length >= 2) {
    const digits = q.replace(/[\s.-]/g, '');
    const pattern = `%${q.replace(/[%_\\,()]/g, '')}%`;
    const db = createSupabaseAdmin();
    const { data } = /^\+?\d{3,}$/.test(digits)
      ? await db.from('customers').select('id, full_name, phone, no_show_count').like('phone', `%${digits.replace(/^\+84/, '0').replace(/^0/, '')}%`).limit(20)
      : await db.from('customers').select('id, full_name, phone, no_show_count').ilike('full_name', pattern).limit(20);
    const withBookings = await Promise.all((data ?? []).map(async (c) => ({ ...c, bookings: await customerHistory(ctx, c.id as string) })));
    // Quản lý chỉ thấy khách có lịch ở phòng được giao.
    results = (ctx.staff.role === 'owner' ? withBookings : withBookings.filter((c) => c.bookings.length > 0)) as typeof results;
  }
  return (
    <main className="staff-body">
      <Head title="Tìm khách" back="/quan-ly" />
      <form role="search" style={{ display: 'flex', gap: 8 }}>
        <input className="input" name="q" defaultValue={q} placeholder="Tên hoặc số điện thoại" aria-label="Tìm theo tên hoặc số điện thoại" autoFocus style={{ flex: 1 }} />
        <button className="btn btn-primary" style={{ width: 'auto' }}><Icon name="search" size={18} /></button>
      </form>
      {q.length >= 2 && results.length === 0 && <div className="empty-box">Không tìm thấy khách nào khớp “{q}”.</div>}
      {results.map((c) => (
        <section key={c.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="row-line">
            <div><b>{c.full_name ?? 'Khách'}</b><span className="small muted">{c.phone ?? 'Chưa có SĐT'}{c.no_show_count ? ` · vắng mặt ${c.no_show_count} lần` : ''}</span></div>
            <div className="btn-row">
              {c.phone && <a className="round" href={`tel:${c.phone}`} aria-label="Gọi"><Icon name="phone" size={16} /></a>}
            </div>
          </div>
          {c.bookings.length ? (
            <div className="list">
              {c.bookings.slice(0, 5).map((b) => (
                <Link key={b.id} className="item" href={`/quan-ly/lich-hen/${b.id}`}>
                  <span className="grow"><b>{fmtTime(b.starts_at)} · {fmtDay(b.starts_at)}</b><div className="sub">{b.room.name}</div></span>
                  <StatusChip status={b.status} />
                </Link>
              ))}
            </div>
          ) : <span className="small muted">Chưa có lịch hẹn.</span>}
        </section>
      ))}
    </main>
  );
}

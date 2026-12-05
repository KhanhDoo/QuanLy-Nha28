import Link from 'next/link';
import { listCustomers, LOGIN_LABEL, type CustomerRow } from '@/lib/staff/customers';
import { fmtDay, fmtTime } from '@/lib/booking/time';
import { Icon } from '@/app/components/icons';
import { Head } from '../../../_ui/bits';

export const metadata = { title: 'Khách hàng' };
export const dynamic = 'force-dynamic';

const FILTERS: [string, string, (c: CustomerRow) => boolean][] = [
  ['', 'Tất cả', () => true],
  ['sap-toi', 'Có lịch sắp tới', (c) => c.upcoming > 0],
  ['chua-dat', 'Chưa đặt lịch', (c) => c.bookings === 0],
  ['vang-mat', 'Từng vắng mặt', (c) => c.no_show_count > 0],
  ['chua-xac-minh', 'SĐT chưa xác minh', (c) => !!c.phone && !c.phone_verified],
];

const ago = (d: Date) => {
  const m = Math.round((Date.now() - d.getTime()) / 60000);
  if (m < 1) return 'vừa xong';
  if (m < 60) return `${m} phút trước`;
  if (m < 24 * 60) return `${Math.round(m / 60)} giờ trước`;
  if (m < 7 * 24 * 60) return `${Math.round(m / 1440)} ngày trước`;
  return fmtDay(d);
};

/** Danh sách khách đã tương tác với trang (chỉ chủ nhà): ai, liên hệ thế nào, đã làm gì, lần cuối khi nào. */
export default async function Customers({ searchParams }: { searchParams: { q?: string; loc?: string } }) {
  const all = await listCustomers();
  const q = (searchParams.q ?? '').trim().toLowerCase();
  const digits = q.replace(/\D/g, '');
  const filter = FILTERS.find((f) => f[0] === (searchParams.loc ?? '')) ?? FILTERS[0];
  const rows = all.filter(filter[2]).filter((c) => !q
    || (c.full_name ?? '').toLowerCase().includes(q) || (c.email ?? '').toLowerCase().includes(q)
    || (digits.length >= 3 && (c.phone ?? '').includes(digits)));
  const week = all.filter((c) => Date.now() - c.last_activity.getTime() < 7 * 86400_000).length;
  return (
    <main className="staff-body">
      <Head title="Khách hàng" back="/quan-ly/tai-khoan" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
        {[[all.length, 'khách'], [week, 'hoạt động 7 ngày'], [all.filter((c) => c.upcoming > 0).length, 'có lịch sắp tới']].map(([n, t]) => (
          <div key={t as string} className="card" style={{ padding: 12, textAlign: 'center' }}><b style={{ fontSize: 22 }}>{n}</b><div className="small muted">{t}</div></div>
        ))}
      </div>
      <form style={{ display: 'flex', gap: 8 }}>
        {searchParams.loc && <input type="hidden" name="loc" value={searchParams.loc} />}
        <input className="input" name="q" defaultValue={searchParams.q} placeholder="Tìm tên, số điện thoại, email" style={{ flex: 1 }} />
        <button className="btn" type="submit" aria-label="Tìm"><Icon name="search" size={18} /></button>
      </form>
      <nav className="seg" style={{ overflowX: 'auto', flexWrap: 'nowrap' }}>
        {FILTERS.map(([k, t]) => (
          <Link key={k} href={`/quan-ly/quan-tri/khach-hang${k || q ? `?${new URLSearchParams({ ...(k ? { loc: k } : {}), ...(q ? { q } : {}) })}` : ''}`} aria-current={filter[0] === k ? 'true' : undefined} style={{ whiteSpace: 'nowrap' }}>{t}</Link>
        ))}
      </nav>
      {rows.length === 0 ? <p className="muted">Không có khách nào khớp.</p> : (
        <div className="list">
          {rows.map((c) => (
            <Link key={c.id} className="item" href={`/quan-ly/quan-tri/khach-hang/${c.id}`}>
              <span className="grow">
                <b>{c.full_name ?? 'Chưa có tên'}</b>{c.no_show_count > 0 && <span className="chip warn" style={{ marginLeft: 6 }}>vắng {c.no_show_count}</span>}
                <div className="sub">{c.phone ? `${c.phone}${c.phone_verified ? ' ✓' : ' (chưa xác minh)'}` : c.email ?? '—'} · {LOGIN_LABEL[c.login]}</div>
                <div className="sub">{c.bookings} lịch{c.upcoming ? ` (${c.upcoming} sắp tới)` : ''} · {c.messages} tin · {c.favorites} ♥ · {ago(c.last_activity)}</div>
              </span>
              <Icon name="chev" size={18} />
            </Link>
          ))}
        </div>
      )}
      <p className="small muted" style={{ margin: 0 }}>Hoạt động gần nhất tính theo: đăng nhập, đặt lịch, nhắn tin, thêm yêu thích. Cập nhật lúc {fmtTime(new Date())}.</p>
    </main>
  );
}

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { customerDetail, LOGIN_LABEL } from '@/lib/staff/customers';
import { fmtDay, fmtTime } from '@/lib/booking/time';
import { Icon } from '@/app/components/icons';
import { Head } from '../../../../_ui/bits';

export const dynamic = 'force-dynamic';

const when = (d: Date) => `${fmtTime(d)} · ${fmtDay(d)}`;

/** Hồ sơ khách: thông tin liên hệ, thống kê và dòng thời gian mọi tương tác (chỉ chủ nhà). */
export default async function CustomerPage({ params }: { params: { id: string } }) {
  if (!/^[0-9a-f-]{36}$/.test(params.id)) notFound();
  const d = await customerDetail(params.id);
  if (!d) notFound();
  const { c, stats, timeline } = d;
  return (
    <main className="staff-body">
      <Head title={c.full_name ?? 'Khách chưa có tên'} back="/quan-ly/quan-tri/khach-hang" />
      {c.phone && (
        <div style={{ display: 'flex', gap: 8 }}>
          <a className="btn btn-primary btn-sm" href={`tel:${c.phone}`}><Icon name="phone" size={16} />Gọi {c.phone}</a>
          <a className="btn btn-sm" href={`https://zalo.me/${c.phone}`} target="_blank" rel="noreferrer">Zalo</a>
        </div>
      )}
      <section className="card">
        <dl className="kv" style={{ margin: 0 }}>
          <dt>Điện thoại</dt><dd>{c.phone ?? '—'}{c.phone && (c.phone_verified ? <span className="chip ok" style={{ marginLeft: 8 }}>✓ đã xác minh</span> : <span className="chip warn" style={{ marginLeft: 8 }}>chưa xác minh</span>)}</dd>
          <dt>Email</dt><dd>{c.email ?? '—'}</dd>
          <dt>Đăng nhập bằng</dt><dd>{LOGIN_LABEL[d.login]}{c.telegram ? ' · nhận thông báo qua Telegram' : ''}</dd>
          <dt>Tạo hồ sơ</dt><dd>{when(new Date(c.created_at))}</dd>
          <dt>Đăng nhập gần nhất</dt><dd>{d.lastSignIn ? when(d.lastSignIn) : '—'}</dd>
          <dt>Số lần vắng mặt</dt><dd>{c.no_show_count > 0 ? <b style={{ color: 'var(--warning)' }}>{c.no_show_count} (lịch mới cần chủ nhà xác nhận)</b> : 0}</dd>
        </dl>
      </section>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
        {[[stats.bookings, 'lịch đặt'], [stats.viewed, 'đã xem'], [stats.noShow, 'vắng mặt'], [stats.cancelled, 'đã huỷ'], [stats.messages, 'tin nhắn'], [stats.favorites, 'yêu thích']].map(([n, t]) => (
          <div key={t as string} className="card" style={{ padding: 10, textAlign: 'center' }}><b style={{ fontSize: 20 }}>{n}</b><div className="small muted">{t}</div></div>
        ))}
      </div>
      <h2 className="h2" style={{ margin: '8px 0 0' }}>Dòng thời gian</h2>
      <div className="list">
        {timeline.map((t, i) => {
          const body = (
            <>
              <Icon name={t.icon} size={18} />
              <span className="grow"><span style={{ whiteSpace: 'normal' }}>{t.text}</span><div className="sub">{when(t.at)}</div></span>
              {t.href && <Icon name="chev" size={16} />}
            </>
          );
          return t.href ? <Link key={i} className="item" href={t.href}>{body}</Link> : <div key={i} className="item">{body}</div>;
        })}
      </div>
    </main>
  );
}

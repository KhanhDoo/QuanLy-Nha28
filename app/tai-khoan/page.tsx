import type { Metadata } from 'next';
import { requireCustomer } from '@/lib/auth/customer';
import { safeNextPath } from '@/lib/safe-redirect';
import { ContactForm } from './contact-form';

export const metadata: Metadata = { title: 'Thông tin liên hệ' };

export default async function Page({ searchParams }: { searchParams: { next?: string } }) {
  const next = safeNextPath(searchParams.next, '/lich-hen');
  const c = await requireCustomer(`/tai-khoan?next=${encodeURIComponent(next)}`, { needPhone: false });
  return (
    <main className="page">
      <h1 className="h1">Thông tin liên hệ</h1>
      <p className="muted" style={{ margin: 0 }}>Đã đăng nhập: <b data-private style={{ color: 'var(--ink)' }}>{c.phone_verified ? c.phone : c.email}</b>{c.phone_verified && ' ✓ đã xác minh'}</p>
      <ContactForm next={next} name={c.full_name ?? ''} phone={c.phone ?? ''} phoneLocked={!!c.phone_verified} />
    </main>
  );
}

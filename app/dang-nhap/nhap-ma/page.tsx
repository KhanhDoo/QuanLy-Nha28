import type { Metadata } from 'next';
import { shareTags } from '@/lib/share';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { safeNextPath } from '@/lib/safe-redirect';
import { maskPhone, toE164, toLocal } from '@/lib/phone';
import { Icon } from '@/app/components/icons';
import { OtpForm } from './otp-form';

export const metadata: Metadata = { title: 'Nhập mã xác nhận', ...shareTags({ title: 'Đăng nhập Nhà 28', description: 'Đăng nhập một lần để đặt, đổi hoặc huỷ lịch xem phòng tại Nhà 28.' }) };

export default function Page({ searchParams }: { searchParams: { sdt?: string; next?: string } }) {
  const next = safeNextPath(searchParams.next, '/lich-hen');
  const e164 = toE164(searchParams.sdt ?? '');
  if (!e164) redirect(`/dang-nhap/so-dien-thoai?next=${encodeURIComponent(next)}`);
  const local = toLocal(e164)!;
  return (
    <main className="page">
      <Link className="round" href={`/dang-nhap/so-dien-thoai?next=${encodeURIComponent(next)}`} aria-label="Đổi số điện thoại"><Icon name="back" size={18} /></Link>
      <div>
        <h1 className="h1">Nhập mã xác nhận</h1>
        <p className="muted" style={{ margin: '6px 0 0' }}>Mã 6 số vừa được gửi tới <b style={{ color: 'var(--ink)' }}>{maskPhone(local)}</b>. <Link href={`/dang-nhap/so-dien-thoai?next=${encodeURIComponent(next)}`} className="u">Đổi số</Link></p>
      </div>
      <OtpForm phone={local} next={next} />
    </main>
  );
}

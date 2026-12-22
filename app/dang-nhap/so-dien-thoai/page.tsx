import type { Metadata } from 'next';
import { shareTags } from '@/lib/share';
import Link from 'next/link';
import { safeNextPath } from '@/lib/safe-redirect';
import { PhoneForm } from './phone-form';
import { Icon } from '@/app/components/icons';

export const metadata: Metadata = { title: 'Đăng nhập bằng số điện thoại', ...shareTags({ title: 'Đăng nhập Nhà 28', description: 'Đăng nhập một lần để đặt, đổi hoặc huỷ lịch xem phòng tại Nhà 28.' }) };

export default function Page({ searchParams }: { searchParams: { next?: string } }) {
  const next = safeNextPath(searchParams.next, '/lich-hen');
  return (
    <main className="page">
      <Link className="round" href={`/dang-nhap?next=${encodeURIComponent(next)}`} aria-label="Quay lại"><Icon name="back" size={18} /></Link>
      <div>
        <h1 className="h1">Số điện thoại của bạn</h1>
        <p className="muted" style={{ margin: '6px 0 0' }}>Chúng tôi gửi mã 6 số để xác nhận. Quản lý dùng số này để gọi nhắc lịch xem.</p>
      </div>
      <PhoneForm next={next} />
    </main>
  );
}

import Link from 'next/link';
import type { Metadata } from 'next';
import { shareTags } from '@/lib/share';
import { getBuilding, homeReader, DEFAULT_BUILDING } from '@/lib/building';

export const metadata: Metadata = { title: 'Chính sách bảo mật', ...shareTags({ title: 'Chính sách bảo mật · Nhà 28', description: 'Nhà 28 dùng và bảo vệ thông tin của khách đặt lịch xem phòng như thế nào.' }) };
export const revalidate = 3600;

async function load() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return DEFAULT_BUILDING;
  try { return (await getBuilding(homeReader())).building; } catch { return DEFAULT_BUILDING; }
}

/** Trang bắt buộc khi chạy quảng cáo Meta và khi thu số điện thoại khách. */
export default async function Privacy() {
  const b = await load();
  return (
    <main className="page legal">
      <Link href="/" className="small muted">← {b.name}</Link>
      <h1 style={{ margin: 0 }}>Chính sách bảo mật</h1>
      <p className="small muted">Cập nhật ngày 10/12/2026</p>

      <h2>Chúng tôi thu thập gì</h2>
      <ul>
        <li>Họ tên, số điện thoại, email hoặc tài khoản Telegram bạn dùng để đăng nhập và đặt lịch xem phòng.</li>
        <li>Lịch hẹn: phòng, giờ xem, ghi chú bạn để lại và kết quả buổi xem.</li>
        <li>Bạn đến trang từ đâu (ví dụ quảng cáo Facebook, Zalo) và các trang bạn đã xem, để biết kênh nào hiệu quả.</li>
      </ul>

      <h2>Dùng để làm gì</h2>
      <ul>
        <li>Xác nhận, nhắc và đổi lịch xem phòng; liên hệ lại khi bạn quan tâm.</li>
        <li>Cải thiện trang và đo hiệu quả quảng cáo.</li>
      </ul>
      <p>Chúng tôi không bán hay cho thuê thông tin của bạn.</p>

      <h2>Công cụ bên thứ ba</h2>
      <ul>
        <li><b>Meta Pixel</b> (Facebook/Instagram): đo lượt xem phòng và lượt đặt lịch từ quảng cáo. Không gửi tên hay số điện thoại.</li>
        <li><b>PostHog</b>: thống kê lượt truy cập và ghi lại thao tác trên trang để sửa lỗi; mọi ô nhập và thông tin cá nhân đều được che.</li>
        <li><b>Telegram</b>, email và SMS: gửi tin xác nhận và nhắc lịch.</li>
        <li><b>Supabase</b> và <b>Vercel</b>: lưu trữ dữ liệu và vận hành trang.</li>
      </ul>
      <p>Trang dùng cookie để ghi nhớ đăng nhập và nguồn truy cập trong 30 ngày. Bạn có thể xoá cookie trong cài đặt trình duyệt.</p>

      <h2>Lưu trữ</h2>
      <p>Thông tin được giữ tối đa 12 tháng sau lần đặt lịch gần nhất, sau đó được xoá hoặc ẩn danh.</p>

      <h2>Quyền của bạn</h2>
      <p>Bạn có thể yêu cầu xem, sửa hoặc xoá thông tin của mình bất cứ lúc nào{b.zalo_url ? <> qua <a href={b.zalo_url} target="_blank" rel="noopener noreferrer">Zalo</a></> : ''}.</p>
    </main>
  );
}

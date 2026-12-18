import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getActiveBookingForRoom, getRoomBySlug, isFavorite, listSlots, roomBookable } from '@/lib/booking/queries';
import { optionalCustomer } from '@/lib/auth/customer';
import { formatVnd } from '@/lib/booking/time';
import { getBuilding } from '@/lib/building';
import { RoomView } from './room-view';

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const r = await getRoomBySlug(params.slug);
  if (!r) return { title: 'Không tìm thấy phòng' };
  // Ảnh + mô tả khi gửi đường dẫn qua Messenger, Zalo, Facebook, Telegram (Open Graph).
  const price = r.price_vnd ? `${formatVnd(r.price_vnd)}/tháng` : null;
  const title = [r.name, price, r.area_m2 ? `${r.area_m2} m²` : null].filter(Boolean).join(' · ');
  const summary = (r.description ?? '').replace(/\s+/g, ' ').trim();
  const description = [r.address, summary.length > 150 ? `${summary.slice(0, 150).replace(/\s\S*$/, '')}…` : summary, 'Bấm để xem ảnh và đặt lịch xem phòng.']
    .filter(Boolean).join(' · ');
  // Ảnh 1200×630 do trang tự tạo từ ảnh bìa (Messenger cần kích thước cố định); đổi ảnh bìa → ?v= đổi theo.
  const cover = r.photos[0];
  const image = cover ? `/p/${r.slug}/anh-chia-se?v=${encodeURIComponent(cover.split('/').pop()!.replace(/\.\w+$/, ''))}` : null;
  const url = `/p/${r.slug}`;
  return {
    title: r.name,
    description,
    alternates: { canonical: url },
    openGraph: { type: 'website', siteName: 'Nhà 28', locale: 'vi_VN', url, title, description, ...(image ? { images: [{ url: image, width: 1200, height: 630, type: 'image/png', alt: r.name }] } : {}) },
    twitter: { card: image ? 'summary_large_image' : 'summary', title, description, ...(image ? { images: [image] } : {}) },
  };
}

export default async function RoomPage({ params }: { params: { slug: string } }) {
  const room = await getRoomBySlug(params.slug);
  if (!room) notFound();
  const customer = await optionalCustomer();
  const [mine, saved] = customer ? await Promise.all([getActiveBookingForRoom(customer.id, room.id), isFavorite(customer.id, room.id)]) : [null, false];
  if (!roomBookable(room) && !mine) {
    return (
      <main className="page" style={{ justifyContent: 'center' }}>
        <h1 className="h1">Đường dẫn đã tắt</h1>
        <p className="muted" style={{ margin: 0 }}>Phòng {room.name} đã cho thuê hoặc tạm ngừng nhận lịch xem. Nhắn quản lý nếu bạn muốn xem phòng khác.</p>
      </main>
    );
  }
  const now = new Date();
  const heldUntil = room.status === 'dang_giu' ? room.held_until : null;
  const [{ building }, slots] = await Promise.all([getBuilding(), roomBookable(room) ? listSlots(room.id, customer?.id ?? null, now, heldUntil) : Promise.resolve([])]);
  return <RoomView room={room} building={building} slots={slots} mine={mine} saved={saved} now={now} />;
}

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getActiveBookingForRoom, getRoomBySlug, isFavorite, listSlots, roomBookable } from '@/lib/booking/queries';
import { optionalCustomer } from '@/lib/auth/customer';
import { getBuilding } from '@/lib/building';
import { roomShareImage, roomShareTitle, shareTags } from '@/lib/share';
import { RoomView } from './room-view';

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const r = await getRoomBySlug(params.slug);
  if (!r) return { title: 'Không tìm thấy phòng' }; // ảnh và mô tả chung lấy từ layout
  const summary = (r.description ?? '').replace(/\s+/g, ' ').trim();
  const description = roomBookable(r)
    ? [r.address, summary.length > 150 ? `${summary.slice(0, 150).replace(/\s\S*$/, '')}…` : summary, 'Bấm để xem ảnh và đặt lịch xem phòng.'].filter(Boolean).join(' · ')
    : 'Phòng này đã cho thuê hoặc tạm ngừng nhận lịch xem. Vào Nhà 28 để xem phòng khác.';
  const url = `/p/${r.slug}`;
  return {
    title: r.name,
    alternates: { canonical: url },
    ...shareTags({ title: roomShareTitle(r), description, url, image: roomShareImage(r), alt: r.name }),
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

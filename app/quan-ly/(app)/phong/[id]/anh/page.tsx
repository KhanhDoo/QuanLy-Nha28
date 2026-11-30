import { notFound, redirect } from 'next/navigation';
import { requireStaff } from '@/lib/auth/server';
import { getStaffRoom, photoUrl } from '@/lib/staff/queries';
import { allowed } from '@/lib/staff/scope';
import { PhotoManager } from './manager';

export const metadata = { title: 'Quản lý ảnh' };
export const dynamic = 'force-dynamic';

export default async function Photos({ params }: { params: { id: string } }) {
  const ctx = await requireStaff();
  if (!allowed(ctx, 'admin')) redirect(`/quan-ly/phong/${params.id}?loi=FORBIDDEN`);
  const room = await getStaffRoom(ctx, params.id);
  if (!room) notFound();
  const photos = (room.room_photos ?? []).sort((a, b) => a.sort - b.sort).map((p) => ({ id: p.id, url: photoUrl(p.storage_path) }));
  return <PhotoManager roomId={room.id} roomName={room.name} initial={photos} />;
}

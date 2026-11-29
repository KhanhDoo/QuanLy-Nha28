import { notFound, redirect } from 'next/navigation';
import { requireStaff } from '@/lib/auth/server';
import { getStaffRoom, photoUrl } from '@/lib/staff/queries';
import { allowed } from '@/lib/staff/scope';
import { Submit } from '@/app/components/submit';
import { Flash, Head } from '../../../../_ui/bits';
import { deletePhoto, updateRoom, uploadPhoto } from '../../../actions';
import { RoomForm } from '../../room-form';

export const dynamic = 'force-dynamic';

export default async function EditRoom({ params, searchParams }: { params: { id: string }; searchParams: { ok?: string; loi?: string } }) {
  const ctx = await requireStaff();
  if (!allowed(ctx, 'admin')) redirect(`/quan-ly/phong/${params.id}?loi=FORBIDDEN`);
  const room = await getStaffRoom(ctx, params.id);
  if (!room) notFound();
  const photos = (room.room_photos ?? []).sort((a, b) => a.sort - b.sort);
  return (
    <main className="staff-body">
      <Head title={`Sửa ${room.name}`} back={`/quan-ly/phong/${room.id}`} />
      <Flash {...searchParams} />
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <b>Ảnh phòng</b>
        {photos.length > 0 && (
          <div className="photos">
            {photos.map((p) => (
              <figure key={p.id}>
                <img src={photoUrl(p.storage_path)} alt="" loading="lazy" />
                <form action={deletePhoto}>
                  <input type="hidden" name="room_id" value={room.id} /><input type="hidden" name="photo_id" value={p.id} />
                  <Submit className="" aria-label="Xoá ảnh" confirm="Xoá ảnh này?" pending="…">×</Submit>
                </form>
              </figure>
            ))}
          </div>
        )}
        <form action={uploadPhoto} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <input type="hidden" name="room_id" value={room.id} />
          <input type="file" name="photos" accept="image/jpeg,image/png,image/webp" multiple aria-label="Chọn ảnh" />
          <span className="small muted">JPG, PNG hoặc WebP, tối đa 5 MB mỗi ảnh, 8 ảnh mỗi lần. Ảnh đầu tiên là ảnh bìa.</span>
          <Submit className="btn btn-sm" pending="Đang tải lên…">Tải ảnh lên</Submit>
        </form>
      </section>
      <RoomForm room={room} action={updateRoom} />
    </main>
  );
}

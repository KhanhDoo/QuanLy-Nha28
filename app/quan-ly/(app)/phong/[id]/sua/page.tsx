import { notFound, redirect } from 'next/navigation';
import { requireStaff } from '@/lib/auth/server';
import { getStaffRoom, photoUrl } from '@/lib/staff/queries';
import { allowed } from '@/lib/staff/scope';
import { Submit } from '@/app/components/submit';
import { Flash, Head } from '../../../../_ui/bits';
import { deletePhoto, reorderPhotos, updateRoom, uploadPhoto } from '../../../actions';
import { PhotoPicker } from '@/app/components/photo-picker';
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
        <b>Ảnh phòng ({photos.length})</b>
        <span className="small muted" style={{ marginTop: -6 }}>Ảnh đầu tiên là ảnh bìa. Dùng ★ để chọn ảnh bìa, ← → để sắp xếp, × để xoá.</span>
        {photos.length > 0 ? (
          <div className="photos" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>
            {photos.map((p, i) => {
              const ids = photos.map((x) => x.id);
              const move = (to: number) => { const o = ids.filter((x) => x !== p.id); o.splice(to, 0, p.id); return o.join(','); };
              const Btn = ({ order, label, msg, aria }: { order: string; label: string; msg: string; aria: string }) => (
                <form action={reorderPhotos} style={{ display: 'contents' }}>
                  <input type="hidden" name="room_id" value={room.id} /><input type="hidden" name="order" value={order} /><input type="hidden" name="msg" value={msg} />
                  <Submit className="btn btn-sm" aria-label={aria} pending="…" style={{ height: 32, padding: '0 8px', fontSize: 12 }}>{label}</Submit>
                </form>
              );
              return (
                <div key={p.id} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <figure>
                    <img src={photoUrl(p.storage_path)} alt={`Ảnh ${i + 1}`} loading="lazy" />
                    {i === 0 && <span className="chip" style={{ position: 'absolute', left: 4, top: 4, background: 'var(--ink)', color: 'var(--ink-inverse)' }}>Ảnh bìa</span>}
                    <form action={deletePhoto}>
                      <input type="hidden" name="room_id" value={room.id} /><input type="hidden" name="photo_id" value={p.id} />
                      <Submit className="" aria-label={`Xoá ảnh ${i + 1}`} confirm="Xoá ảnh này?" pending="…">×</Submit>
                    </form>
                  </figure>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {i > 0 && <Btn order={move(0)} label="★ Ảnh bìa" msg="Đã đổi ảnh bìa" aria={`Đặt ảnh ${i + 1} làm ảnh bìa`} />}
                    {i > 0 && <Btn order={move(i - 1)} label="←" msg="Đã đổi thứ tự ảnh" aria={`Chuyển ảnh ${i + 1} lên trước`} />}
                    {i < photos.length - 1 && <Btn order={move(i + 1)} label="→" msg="Đã đổi thứ tự ảnh" aria={`Chuyển ảnh ${i + 1} ra sau`} />}
                  </div>
                </div>
              );
            })}
          </div>
        ) : <span className="small muted">Chưa có ảnh. Khách sẽ thấy ô “Ảnh phòng” trống.</span>}
        <form action={uploadPhoto} style={{ display: 'flex', flexDirection: 'column', gap: 8, borderTop: '1px solid var(--border-subtle)', paddingTop: 12 }}>
          <input type="hidden" name="room_id" value={room.id} />
          <b className="small">Thêm ảnh</b>
          <PhotoPicker />
          <Submit className="btn btn-primary btn-sm" pending="Đang tải lên…" style={{ alignSelf: 'flex-start' }}>Tải các ảnh đã chọn</Submit>
        </form>
      </section>
      <RoomForm room={room} action={updateRoom} />
    </main>
  );
}

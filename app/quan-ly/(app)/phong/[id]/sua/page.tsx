import { notFound, redirect } from 'next/navigation';
import { requireStaff } from '@/lib/auth/server';
import { getStaffRoom, photoUrl } from '@/lib/staff/queries';
import { allowed } from '@/lib/staff/scope';
import { Flash, Head } from '../../../../_ui/bits';
import { updateRoom } from '../../../actions';
import Link from 'next/link';
import { Icon } from '@/app/components/icons';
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
      <Link href={`/quan-ly/phong/${room.id}/anh`} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, textDecoration: 'none', color: 'var(--ink)' }}>
        <div className="row-line">
          <div><b>Ảnh phòng</b><span className="small muted">{photos.length ? `${photos.length} ảnh · kéo thả để sắp xếp, chọn ảnh bìa, thêm, xoá` : 'Chưa có ảnh'}</span></div>
          <span className="btn btn-sm">Quản lý ảnh <Icon name="chev" size={16} /></span>
        </div>
        {photos.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
            {photos.slice(0, 4).map((p, i) => (
              <div key={p.id} style={{ position: 'relative', aspectRatio: '1', borderRadius: 10, overflow: 'hidden', background: 'var(--surface-sunken)' }}>
                <img src={photoUrl(p.storage_path)} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                {i === 3 && photos.length > 4 && <span style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,.45)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>+{photos.length - 4}</span>}
              </div>
            ))}
          </div>
        )}
      </Link>
      <RoomForm room={room} action={updateRoom} />
    </main>
  );
}

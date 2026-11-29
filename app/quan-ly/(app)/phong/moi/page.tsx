import { redirect } from 'next/navigation';
import { requireStaff } from '@/lib/auth/server';
import { allowed } from '@/lib/staff/scope';
import { Flash, Head } from '../../../_ui/bits';
import { createRoom } from '../../actions';
import { RoomForm } from '../room-form';

export const metadata = { title: 'Thêm phòng' };

export default async function NewRoom({ searchParams }: { searchParams: { loi?: string } }) {
  const ctx = await requireStaff();
  if (!allowed(ctx, 'admin')) redirect('/quan-ly/phong?loi=FORBIDDEN');
  return (
    <main className="staff-body">
      <Head title="Thêm phòng" back="/quan-ly/phong" />
      <Flash loi={searchParams.loi} />
      <RoomForm action={createRoom} isNew />
    </main>
  );
}

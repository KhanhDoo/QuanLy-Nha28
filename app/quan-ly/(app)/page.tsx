import { requireStaff } from '@/lib/auth/server';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { can } from '@/lib/auth/permissions';
import { signOut } from '../actions';

export const metadata = { title: 'Trang quản lý' };

export default async function Page() {
  const { staff, roomIds } = await requireStaff();
  const db = createSupabaseAdmin();
  let q = db.from('rooms').select('id,name,status').order('name');
  if (staff.role !== 'owner') q = q.in('id', roomIds.length ? roomIds : ['00000000-0000-0000-0000-000000000000']);
  const { data: rooms } = await q;
  const perms: [string, boolean][] = [
    ['Đặt giúp, đổi, huỷ lịch', can(staff, roomIds, 'manage_bookings')],
    ['Sửa lịch rảnh', can(staff, roomIds, 'edit_availability')],
    ['Đánh dấu đã thuê', can(staff, roomIds, 'mark_rented')],
    ['Quản trị (nhân sự, giá, nhật ký)', can(staff, roomIds, 'admin')],
  ];
  return (
    <main className="page">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span className="pill" style={{ alignSelf: 'flex-start', color: staff.role === 'owner' ? 'var(--brand)' : 'var(--success)' }}>
          {staff.role === 'owner' ? 'Chủ nhà' : 'Quản lý'}
        </span>
        <h1 className="h1">Xin chào{staff.full_name ? `, ${staff.full_name}` : ''}</h1>
        <p className="muted small" style={{ margin: 0 }}>{staff.email}</p>
      </div>
      <section className="card" aria-labelledby="quyen">
        <h2 id="quyen" style={{ fontSize: 16, margin: '0 0 8px' }}>Quyền của bạn</h2>
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          {perms.map(([t, ok]) => <li key={t} style={{ color: ok ? 'var(--ink)' : 'var(--ink-subtle)' }}>{t}: {ok ? 'có' : 'không'}</li>)}
        </ul>
      </section>
      <section className="card" aria-labelledby="phong">
        <h2 id="phong" style={{ fontSize: 16, margin: '0 0 8px' }}>{staff.role === 'owner' ? 'Tất cả phòng' : 'Phòng được giao'}</h2>
        {rooms && rooms.length ? (
          <ul style={{ margin: 0, paddingLeft: 18 }}>{rooms.map((r) => <li key={r.id}>{r.name}</li>)}</ul>
        ) : (
          <p className="muted small" style={{ margin: 0 }}>Chưa có phòng nào. Phòng được thêm ở đợt 2.</p>
        )}
      </section>
      <p className="note">Lịch theo tháng, Việc cần làm, Phòng, Khách và Quản trị sẽ có ở đợt 3.</p>
      <form action={signOut}>
        <button className="btn" type="submit">Đăng xuất</button>
      </form>
    </main>
  );
}

import Link from 'next/link';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { Submit } from '@/app/components/submit';
import { Icon } from '@/app/components/icons';
import { Flash, Head } from '../../_ui/bits';
import { addStaff } from '../actions';
import { PermFields } from './perm-fields';

export const metadata = { title: 'Quản trị' };
export const dynamic = 'force-dynamic';

export default async function Admin({ searchParams }: { searchParams: { ok?: string; loi?: string } }) {
  const db = createSupabaseAdmin();
  const [{ data: staff }, { data: rooms }, { data: links }] = await Promise.all([
    db.from('staff').select('id, email, full_name, role, active, user_id').order('role', { ascending: false }).order('created_at'),
    db.from('rooms').select('id, name').order('name'),
    db.from('staff_rooms').select('staff_id'),
  ]);
  const roomCount = new Map<string, number>();
  for (const l of links ?? []) roomCount.set(l.staff_id as string, (roomCount.get(l.staff_id as string) ?? 0) + 1);
  return (
    <main className="staff-body">
      <Head title="Nhân sự & quyền" back="/quan-ly/tai-khoan" />
      <Flash {...searchParams} />
      <div className="list">
        {(staff ?? []).map((s) => (
          <Link key={s.id} className="item" href={s.role === 'owner' ? '#' : `/quan-ly/quan-tri/nhan-su/${s.id}`} aria-disabled={s.role === 'owner'}>
            <span className="grow">
              <b>{s.full_name ?? s.email}</b>
              <div className="sub">{s.email}{s.role === 'owner' ? '' : ` · ${roomCount.get(s.id) ?? 0} phòng`}{s.user_id ? '' : ' · chưa đăng nhập lần nào'}</div>
            </span>
            <span className={`chip ${s.role === 'owner' ? 'brand' : s.active ? 'ok' : 'bad'}`}>{s.role === 'owner' ? 'Chủ nhà' : s.active ? 'Quản lý' : 'Đã thu hồi'}</span>
            {s.role !== 'owner' && <Icon name="chev" size={18} />}
          </Link>
        ))}
      </div>
      <details className="card">
        <summary style={{ cursor: 'pointer', fontWeight: 700 }}>+ Thêm quản lý</summary>
        <form action={addStaff} style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
          <div className="form-grid">
            <label className="field">Gmail *<input className="input" name="email" type="email" required placeholder="ten@gmail.com" /></label>
            <label className="field">Họ tên<input className="input" name="full_name" maxLength={80} /></label>
          </div>
          <PermFields rooms={rooms ?? []} />
          <p className="note" style={{ margin: 0 }}>Người này đăng nhập ở <b>/quan-ly</b> bằng đúng Gmail trên rồi nhập mã gửi qua email. Lưu ý: với địa chỉ gửi thử của Resend, email mã chỉ tới được hộp thư chủ tài khoản Resend.</p>
          <Submit>Thêm quản lý</Submit>
        </form>
      </details>
    </main>
  );
}

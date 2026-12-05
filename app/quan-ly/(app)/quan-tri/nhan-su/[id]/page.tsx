import { notFound } from 'next/navigation';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { fmtDay, fmtTime } from '@/lib/booking/time';
import { Submit } from '@/app/components/submit';
import { Flash, Head } from '../../../../_ui/bits';
import { setStaffActive, setStaffRole, updateStaff } from '../../../actions';
import { requireStaff } from '@/lib/auth/server';
import { redirect } from 'next/navigation';
import { PermFields } from '../../perm-fields';

export const dynamic = 'force-dynamic';

export default async function StaffEdit({ params, searchParams }: { params: { id: string }; searchParams: { ok?: string; loi?: string } }) {
  if (!/^[0-9a-f-]{36}$/.test(params.id)) notFound();
  const db = createSupabaseAdmin();
  const [{ data: s }, { data: rooms }, { data: links }, { data: sessions }] = await Promise.all([
    db.from('staff').select('*').eq('id', params.id).maybeSingle(),
    db.from('rooms').select('id, name').order('name'),
    db.from('staff_rooms').select('room_id').eq('staff_id', params.id),
    db.from('staff_sessions').select('id, user_agent, last_seen_at, expires_at').eq('staff_id', params.id).is('revoked_at', null).gt('expires_at', new Date().toISOString()).order('last_seen_at', { ascending: false }).limit(10),
  ]);
  if (!s) notFound();
  const me = await requireStaff();
  if (s.id === me.staff.id) redirect('/quan-ly/tai-khoan');
  const owner = s.role === 'owner';
  const assigned = new Set((links ?? []).map((l) => l.room_id as string));
  return (
    <main className="staff-body">
      <Head title={s.full_name ?? s.email} back="/quan-ly/quan-tri" />
      <Flash {...searchParams} />
      <span className="small muted" style={{ marginTop: -10 }}>{s.email} · {owner ? 'Đồng chủ nhà' : 'Quản lý'} · {s.active ? 'đang có quyền' : 'đã thu hồi quyền'}</span>
      <form action={setStaffRole} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <input type="hidden" name="staff_id" value={s.id} /><input type="hidden" name="role" value={owner ? 'manager' : 'owner'} />
        <b>Vai trò: {owner ? 'Đồng chủ nhà (toàn quyền)' : 'Quản lý'}</b>
        <span className="small muted">{owner ? 'Có mọi quyền như chủ nhà: mọi phòng, giá, nhân sự, nhật ký, khách hàng, xác nhận khách từng vắng mặt.' : 'Chỉ làm việc trên các phòng được giao, với các quyền đã chọn bên dưới.'}</span>
        {owner
          ? <Submit className="btn" confirm="Chuyển người này về Quản lý? Sau đó chọn phòng và quyền.">Chuyển về Quản lý</Submit>
          : <Submit className="btn" confirm="Cho người này toàn quyền như chủ nhà?">Nâng thành Đồng chủ nhà</Submit>}
      </form>
      <form action={updateStaff} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <input type="hidden" name="staff_id" value={s.id} />
        <label className="field">Họ tên<input className="input" name="full_name" defaultValue={s.full_name ?? ''} maxLength={80} /></label>
        {!owner && <PermFields v={s} rooms={rooms ?? []} assigned={assigned} />}
        <Submit>{owner ? 'Lưu' : 'Lưu quyền'}</Submit>
      </form>
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <b>Thiết bị đang đăng nhập ({sessions?.length ?? 0})</b>
        {(sessions ?? []).map((x) => (
          <span key={x.id} className="small muted">{(x.user_agent ?? 'Không rõ').slice(0, 70)} · dùng lần cuối {fmtTime(new Date(x.last_seen_at))} {fmtDay(new Date(x.last_seen_at))}</span>
        ))}
      </section>
      <form action={setStaffActive}>
        <input type="hidden" name="staff_id" value={s.id} /><input type="hidden" name="active" value={s.active ? '0' : '1'} />
        {s.active
          ? <Submit className="btn btn-danger" confirm="Thu hồi quyền và đăng xuất mọi thiết bị của người này?">Thu hồi quyền</Submit>
          : <Submit className="btn">Cấp lại quyền</Submit>}
      </form>
    </main>
  );
}

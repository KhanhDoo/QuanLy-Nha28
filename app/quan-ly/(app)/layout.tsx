import { requireStaff } from '@/lib/auth/server';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { roomScope } from '@/lib/staff/scope';
import { StaffNav } from './nav';
import { todoGroup } from '@/lib/staff/todo';
import { listFollowups } from '@/lib/staff/queries';

/** Mọi trang bên trong đều yêu cầu đã qua 2 bước đăng nhập quản lý. */
export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireStaff();
  const db = createSupabaseAdmin();
  let unreadQ = db.from('messages').select('id', { count: 'exact', head: true }).eq('direction', 'customer').is('read_at', null);
  const scope = roomScope(ctx);
  if (scope) unreadQ = unreadQ.in('room_id', scope);
  const now = Date.now();
  let urgentQ = db.from('bookings').select('starts_at, needs_owner_approval, call_result, call_attempts').in('status', ['confirmed', 'room_held'])
    .gte('starts_at', new Date(now - 3 * 86400_000).toISOString()).lte('starts_at', new Date(now + 14 * 86400_000).toISOString());
  if (scope) urgentQ = urgentQ.in('room_id', scope);
  const [meta, unread, active, follow] = await Promise.all([db.from('app_meta').select('value').eq('key', 'schema_version').maybeSingle(), unreadQ, urgentQ, listFollowups(ctx)]);
  const urgent = (active.data ?? []).filter((b) => {
    const g = todoGroup({ status: 'confirmed', starts_at: new Date(b.starts_at as string), needs_owner_approval: !!b.needs_owner_approval, call_attempts: (b.call_attempts as number) ?? 0, call_result: (b.call_result as string) ?? null }, new Date(now), ctx.staff.role === 'owner');
    return g && g !== 'upcoming';
  }).length + follow.length;
  const upgraded = !meta.error && Number(meta.data?.value ?? 0) >= 3;
  return (
    <div className="staff">
      {upgraded ? children : (
        <main className="staff-body">
          <h1 className="h1">Cần nâng cấp cơ sở dữ liệu</h1>
          <p className="muted" style={{ margin: 0 }}>Website đã có trang quản lý mới nhưng cơ sở dữ liệu chưa được cập nhật.</p>
          {ctx.staff.role === 'owner' ? (
            <ol style={{ margin: 0, paddingLeft: 20, lineHeight: 1.8 }}>
              <li>Mở GitHub → file <code>supabase/nang-cap.sql</code> → bấm <b>Copy raw file</b>.</li>
              <li>Vào Supabase → <b>SQL Editor</b> → <b>New query</b> → dán → <b>Run</b>.</li>
              <li>Tải lại trang này.</li>
            </ol>
          ) : <p className="note">Nhờ chủ nhà chạy file nâng cấp rồi tải lại trang.</p>}
        </main>
      )}
      <StaffNav unread={unread.count ?? 0} urgent={urgent} />
    </div>
  );
}

import { AutoRefresh } from '@/app/components/auto-refresh';
import { notFound } from 'next/navigation';
import { requireStaff } from '@/lib/auth/server';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { listMessages } from '@/lib/staff/queries';
import { allowed } from '@/lib/staff/scope';
import { fmtDay, fmtTime } from '@/lib/booking/time';
import { Submit } from '@/app/components/submit';
import { Flash, Head } from '../../../_ui/bits';
import { staffReply } from '../../actions';

export const metadata = { title: 'Trò chuyện' };
export const dynamic = 'force-dynamic';

export default async function Thread({ params, searchParams }: { params: { customerId: string }; searchParams: { phong?: string; loi?: string } }) {
  const ctx = await requireStaff();
  const roomId = searchParams.phong && /^[0-9a-f-]{36}$/.test(searchParams.phong) ? searchParams.phong : null;
  if (!/^[0-9a-f-]{36}$/.test(params.customerId) || (roomId && !allowed(ctx, 'view', roomId)) || (!roomId && ctx.staff.role !== 'owner')) notFound();
  const db = createSupabaseAdmin();
  const [{ data: c }, room, msgs] = await Promise.all([
    db.from('customers').select('full_name, phone').eq('id', params.customerId).maybeSingle(),
    roomId ? db.from('rooms').select('name').eq('id', roomId).maybeSingle() : Promise.resolve({ data: null }),
    listMessages(params.customerId, roomId),
  ]);
  if (!c) notFound();
  // Mở cuộc trò chuyện là đã đọc.
  let rq = db.from('messages').update({ read_at: new Date().toISOString() }).eq('customer_id', params.customerId).eq('direction', 'customer').is('read_at', null);
  rq = roomId ? rq.eq('room_id', roomId) : rq.is('room_id', null);
  await rq;
  return (
    <main className="staff-body">
      <AutoRefresh every={10} />
      <Head title={c.full_name ?? 'Khách'} back="/quan-ly/tin-nhan" action={c.phone ? <a className="btn btn-sm" href={`tel:${c.phone}`}>Gọi</a> : undefined} />
      {room.data?.name && <span className="small muted" style={{ marginTop: -10 }}>{room.data.name}{c.phone ? ` · ${c.phone}` : ''}</span>}
      <Flash loi={searchParams.loi} />
      <div className="chat">
        {msgs.length === 0 && <div className="empty-box">Chưa có tin nhắn.</div>}
        {msgs.map((m) => (
          <div key={m.id} className={`bubble ${m.direction === 'staff' ? 'me' : 'them'}`}>
            {m.body}
            <small>{fmtTime(m.created_at)} · {fmtDay(m.created_at).split(', ')[1]}{m.direction === 'staff' && m.staff_name ? ` · ${m.staff_name}` : ''}</small>
          </div>
        ))}
      </div>
      <form key={msgs.length} action={staffReply} className="composer">
        <input type="hidden" name="customer_id" value={params.customerId} />
        {roomId && <input type="hidden" name="room_id" value={roomId} />}
        <textarea className="input" name="body" rows={2} maxLength={2000} required placeholder="Trả lời khách…" aria-label="Nội dung trả lời" />
        <Submit pending="…">Gửi</Submit>
      </form>
      <span className="small muted">Khách nhận email báo có tin mới và đọc trả lời trên trang phòng.</span>
    </main>
  );
}

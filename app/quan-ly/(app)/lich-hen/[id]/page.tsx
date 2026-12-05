import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireStaff } from '@/lib/auth/server';
import { customerHistory, getStaffBooking } from '@/lib/staff/queries';
import { allowed } from '@/lib/staff/scope';
import { fmtDay, fmtTime } from '@/lib/booking/time';
import { approvalDeadline } from '@/lib/booking/approval';
import { Submit } from '@/app/components/submit';
import { Icon } from '@/app/components/icons';
import { Flash, Head, StatusChip, CALL_RESULT, VIEW_RESULT } from '../../../_ui/bits';
import { approveBooking, markFollowup, recordCall, recordViewing, staffCancel } from '../../actions';

export const metadata = { title: 'Chi tiết lịch hẹn' };
export const dynamic = 'force-dynamic';

export default async function BookingDetail({ params, searchParams }: { params: { id: string }; searchParams: { ok?: string; loi?: string } }) {
  const ctx = await requireStaff();
  const b = await getStaffBooking(ctx, params.id);
  if (!b) notFound();
  const history = (await customerHistory(ctx, b.customer.id)).filter((h) => h.id !== b.id);
  const now = new Date();
  const active = b.status === 'confirmed' || b.status === 'room_held';
  const started = b.starts_at.getTime() <= now.getTime() + 15 * 60_000;
  const back = `/quan-ly/lich-hen/${b.id}`;
  const hidden = <><input type="hidden" name="booking_id" value={b.id} /><input type="hidden" name="back" value={back} /></>;

  return (
    <main className="staff-body">
      <Head title={b.customer.full_name ?? 'Khách'} back="/quan-ly"
        action={allowed(ctx, 'admin') ? <Link className="btn btn-sm" href={`/quan-ly/quan-tri/khach-hang/${b.customer.id}`}><Icon name="user" size={16} />Hồ sơ khách</Link> : undefined} />
      <Flash {...searchParams} />
      <div style={{ background: 'var(--ink)', color: 'var(--ink-inverse)', borderRadius: 16, padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <StatusChip status={b.status} />
          {b.needs_owner_approval && active && <span className="chip warn">Chờ chủ nhà xác nhận</span>}
          {b.source === 'staff' && <span className="chip">Đặt giúp</span>}
          {b.cancelled_late && <span className="chip bad">Huỷ muộn</span>}
        </div>
        <div style={{ fontSize: 24, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{fmtTime(b.starts_at)} · {fmtDay(b.starts_at)}</div>
        <div style={{ opacity: 0.8 }}>{b.room.name}</div>
      </div>

      {b.customer.phone && (
        <div className="btn-row">
          <a className="btn btn-primary btn-sm" href={`tel:${b.customer.phone}`}><Icon name="phone" size={16} />Gọi {b.customer.phone}</a>
          <a className="btn btn-sm" href={`https://zalo.me/${b.customer.phone.replace(/^\+84/, '0')}`} target="_blank" rel="noreferrer">Zalo</a>
          <Link className="btn btn-sm" href={`/quan-ly/tin-nhan/${b.customer.id}?phong=${b.room.id}`}><Icon name="chat" size={16} />Nhắn tin</Link>
        </div>
      )}

      <dl className="kv">
        <dt>Điện thoại</dt><dd>{b.customer.phone ?? '—'}{b.customer.phone && (b.customer.phone_verified
          ? <span className="chip ok" style={{ marginLeft: 8 }}>✓ đã xác minh</span>
          : <span className="chip" style={{ marginLeft: 8, color: 'var(--warning)' }}>chưa xác minh — khách tự nhập</span>)}</dd>
        <dt>Email</dt><dd>{b.customer.email ?? '—'}</dd>
        <dt>Ghi chú</dt><dd>{b.note ?? '—'}</dd>
        <dt>Vắng mặt</dt><dd>{b.customer.no_show_count ? <span style={{ color: 'var(--danger)' }}>{b.customer.no_show_count} lần</span> : 'Chưa lần nào'}</dd>
        <dt>Gọi nhắc</dt><dd>{b.call_result ? `${CALL_RESULT[b.call_result]}${b.call_attempts ? ` · ${b.call_attempts} lần không nghe` : ''}` : 'Chưa gọi'}</dd>
        <dt>Đổi lịch</dt><dd>{b.reschedule_count}/2 lần</dd>
        {b.viewing_result && <><dt>Kết quả xem</dt><dd>{VIEW_RESULT[b.viewing_result]}{b.viewing_note ? ` · ${b.viewing_note}` : ''}</dd></>}
        {b.cancel_reason && <><dt>Lý do huỷ</dt><dd>{b.cancel_reason}</dd></>}
      </dl>

      {(b.cancel_kind || b.status === 'room_held') && (
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8, borderColor: b.followup_done_at ? undefined : 'var(--danger)' }}>
          <b>{b.status === 'room_held' ? 'Lịch tạm hoãn vì phòng đang được giữ' : b.cancel_kind === 'room_rented' ? 'Lịch bị huỷ vì phòng đã cho thuê' : 'Lịch bị huỷ vì phòng đang sửa'}</b>
          <span className="small muted">{b.customer.email ? 'Khách đã nhận email báo.' : 'Khách KHÔNG có email — cần gọi hoặc nhắn Zalo để báo.'} {b.status !== 'room_held' && 'Gợi ý phòng khác còn trống nếu khách vẫn cần.'}</span>
          {b.followup_done_at
            ? <span className="chip ok" style={{ alignSelf: 'flex-start' }}>✓ Đã báo khách lúc {fmtTime(b.followup_done_at)} {fmtDay(b.followup_done_at)}</span>
            : <form action={markFollowup}>{hidden}<Submit className="btn btn-primary btn-sm">✓ Đã báo khách</Submit></form>}
        </section>
      )}

      {active && b.needs_owner_approval && allowed(ctx, 'approve_no_show', b.room.id) && (
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <b>Khách từng vắng mặt {b.customer.no_show_count} lần</b>
          <span className="small muted">Xác nhận để giữ lịch, hoặc huỷ lịch (khách nhận email báo huỷ). <b style={{ color: 'var(--warning)' }}>Hạn xác nhận: {fmtTime(approvalDeadline(b.created_at, b.starts_at))} {fmtDay(approvalDeadline(b.created_at, b.starts_at))}</b> — quá hạn lịch tự huỷ.</span>
          <div className="btn-row">
            <form action={approveBooking}>{hidden}<Submit className="btn btn-primary btn-sm">Xác nhận lịch</Submit></form>
            <form action={staffCancel}>{hidden}<input type="hidden" name="reason" value="Chủ nhà không xác nhận (khách từng vắng mặt)" /><Submit className="btn btn-sm btn-danger" confirm="Huỷ lịch này?">Không nhận</Submit></form>
          </div>
        </section>
      )}

      {active && !started && (
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <b>Ghi kết quả gọi nhắc</b>
          <div className="btn-row">
            {(['confirmed', 'no_answer', 'reschedule'] as const).map((r) => (
              <form key={r} action={recordCall}>{hidden}<input type="hidden" name="result" value={r} /><Submit className={`btn btn-sm${r === 'confirmed' ? ' btn-primary' : ''}`}>{CALL_RESULT[r]}</Submit></form>
            ))}
            <form action={recordCall}>{hidden}<input type="hidden" name="result" value="cancel" /><Submit className="btn btn-sm btn-danger" confirm="Khách báo huỷ: huỷ lịch này?">{CALL_RESULT.cancel}</Submit></form>
          </div>
          {b.call_result === 'no_answer' && b.call_attempts >= 3 && <span className="small" style={{ color: 'var(--warning)' }}>Không nghe máy 3 lần: sau giờ xem 15 phút hệ thống tự ghi vắng mặt.</span>}
          {b.call_result === 'reschedule' && <span className="small muted">Nhắn khách bấm “Đổi lịch” trong email, hoặc huỷ rồi đặt giúp giờ mới.</span>}
        </section>
      )}

      {active && started && (
        <section className="card">
          <form action={recordViewing} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {hidden}
            <b>Ghi kết quả buổi xem</b>
            {Object.entries(VIEW_RESULT).map(([k, t], i) => (
              <label key={k} className="radio"><input type="radio" name="result" value={k} defaultChecked={i === 0} />{t}</label>
            ))}
            <textarea name="note" className="input" rows={2} maxLength={500} placeholder="Ghi chú (khách cần gì, hẹn liên hệ lại khi nào…)" aria-label="Ghi chú" />
            <Submit>Lưu kết quả</Submit>
            <span className="small muted">“Đang cân nhắc” tự thêm khách vào danh sách Khách quan tâm.</span>
          </form>
        </section>
      )}

      {active && allowed(ctx, 'manage_bookings', b.room.id) && (
        <details className="choose">
          <summary className="btn btn-danger">Huỷ lịch</summary>
          <form action={staffCancel} style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
            {hidden}
            <input className="input" name="reason" maxLength={300} placeholder="Lý do (gửi kèm email cho khách)" aria-label="Lý do huỷ" required />
            <Submit className="btn btn-danger">Xác nhận huỷ</Submit>
          </form>
        </details>
      )}

      {history.length > 0 && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h2 className="section-title">Lịch khác của khách này</h2>
          <div className="list">
            {history.map((h) => (
              <Link key={h.id} className="item" href={`/quan-ly/lich-hen/${h.id}`}>
                <span className="grow"><b>{fmtTime(h.starts_at)} · {fmtDay(h.starts_at)}</b><div className="sub">{h.room.name}</div></span>
                <StatusChip status={h.status} />
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

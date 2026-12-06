import { requireStaff } from '@/lib/auth/server';
import { allowed } from '@/lib/staff/scope';
import { listStaffRooms } from '@/lib/staff/queries';
import { roomCoverage } from '@/lib/staff/coverage';
import { fmtDay } from '@/lib/booking/time';
import { Submit } from '@/app/components/submit';
import { Flash, Head } from '../../../_ui/bits';
import { addSlotsBulk } from '../../actions';

export const metadata = { title: 'Lịch rảnh tuần tới' };
export const dynamic = 'force-dynamic';

const WD: [number, string][] = [[1, 'T2'], [2, 'T3'], [3, 'T4'], [4, 'T5'], [5, 'T6'], [6, 'T7'], [0, 'CN']];
const TIMES = Array.from({ length: 21 }, (_, i) => { const m = 9 * 60 + i * 30; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; });
const DEFAULT_TIMES = ['09:00', '10:30', '13:30', '15:00', '16:30', '18:00'];

/** Mở lịch rảnh cho nhiều phòng cùng lúc: chép tuần này sang tuần sau, hoặc áp mẫu giờ. */
export default async function WeekAvailability({ searchParams }: { searchParams: { ok?: string; loi?: string } }) {
  const ctx = await requireStaff();
  const rooms = (await listStaffRooms(ctx)).filter((r) => allowed(ctx, 'edit_availability', r.id) && r.status !== 'da_thue');
  const cover = await roomCoverage(rooms.map((r) => r.id));
  const RoomPicks = () => (
    <div className="list">
      {rooms.map((r) => {
        const c = cover.get(r.id);
        return (
          <label key={r.id} className="item" style={{ cursor: 'pointer' }}>
            <input type="checkbox" name="rooms" value={r.id} defaultChecked={r.status === 'trong'} style={{ width: 20, height: 20 }} />
            <span className="grow"><b>{r.name}</b>
              <div className="sub">{c?.last ? `Đã mở tới ${fmtDay(c.last)} · ${c.free} giờ trống` : 'Chưa mở giờ nào'}{r.status === 'dang_sua' ? ' · đang sửa' : r.status === 'dang_giu' ? ' · đang giữ' : ''}</div>
            </span>
            {c && c.days < 7 && r.status === 'trong' && <span className="chip warn">còn {c.days} ngày</span>}
          </label>
        );
      })}
    </div>
  );
  return (
    <main className="staff-body">
      <Head title="Lịch rảnh tuần tới" back="/quan-ly/phong" />
      <p className="muted" style={{ margin: '-10px 0 0', fontSize: 14 }}>Khách đặt được tới 7 ngày tới, nên mỗi phòng cần luôn mở sẵn ít nhất 7 ngày.</p>
      <Flash {...searchParams} />
      {!rooms.length ? <div className="empty-box">Bạn chưa được giao phòng nào có quyền sửa lịch rảnh.</div> : (
        <>
          <form action={addSlotsBulk} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <input type="hidden" name="mode" value="copy" />
            <div><b style={{ fontSize: 17 }}>Lặp lại lịch tuần này</b><div className="small muted">Chép các giờ đã mở của 7 ngày tới sang đúng thứ đó ở tuần sau. Giờ đã có được giữ nguyên.</div></div>
            <RoomPicks />
            <Submit className="btn btn-primary">Chép sang tuần sau</Submit>
          </form>
          <form action={addSlotsBulk} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <input type="hidden" name="mode" value="template" />
            <div><b style={{ fontSize: 17 }}>Mở theo mẫu giờ</b><div className="small muted">Chọn thứ và giờ, áp cho các phòng đã chọn từ ngày mai.</div></div>
            <RoomPicks />
            <div className="field">Thứ trong tuần<div className="checks" style={{ marginTop: 6 }}>{WD.map(([v, t]) => <label key={v}><input type="checkbox" name="wd" value={v} defaultChecked />{t}</label>)}</div></div>
            <div className="field">Giờ bắt đầu (mỗi buổi 60 phút)<div className="checks" style={{ marginTop: 6 }}>{TIMES.map((t) => <label key={t}><input type="checkbox" name="times" value={t} defaultChecked={DEFAULT_TIMES.includes(t)} />{t}</label>)}</div></div>
            <div className="field">Trong khoảng
              <div className="checks" style={{ marginTop: 6 }}>
                <label><input type="radio" name="span" value="7" defaultChecked />7 ngày tới</label>
                <label><input type="radio" name="span" value="14" />14 ngày tới</label>
              </div>
            </div>
            <Submit className="btn btn-primary">Mở lịch</Submit>
          </form>
        </>
      )}
    </main>
  );
}

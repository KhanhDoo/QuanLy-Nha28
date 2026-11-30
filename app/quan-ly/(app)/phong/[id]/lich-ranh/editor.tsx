'use client';

import { useMemo, useState } from 'react';
import { Submit } from '@/app/components/submit';
import { DateInput } from '@/app/components/date-input';
import { addSlots } from '../../../actions';

const WD = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const BASE_TIMES = Array.from({ length: 21 }, (_, i) => { const m = 9 * 60 + i * 30; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; });
const DEFAULT = ['09:00', '10:30', '13:30', '15:00', '16:30', '18:00'];
const MAX_DAYS = 31;

const toIso = (vn: string) => { const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(vn); if (!m) return null; const d = new Date(Date.UTC(+m[3], +m[2] - 1, +m[1])); return d.getUTCDate() === +m[1] && d.getUTCMonth() === +m[2] - 1 ? `${m[3]}-${m[2]}-${m[1]}` : null; };
const toVn = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
const addDays = (iso: string, n: number) => { const d = new Date(`${iso}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const label = (iso: string) => `${WD[new Date(`${iso}T00:00:00Z`).getUTCDay()]}, ${toVn(iso)}`;

export type Existing = Record<string, { time: string; busy: boolean }[]>;

/**
 * Lịch rảnh theo khoảng ngày: chọn "từ ngày – đến ngày", rồi chọn giờ riêng cho TỪNG ngày.
 * "Giờ mẫu" giúp điền nhanh cho mọi ngày (hoặc chỉ ngày thường / cuối tuần), sau đó chỉnh từng ngày.
 */
export function AvailabilityEditor({ roomId, today, existing, path }: { roomId: string; today: string; existing: Existing; path: string }) {
  const [from, setFrom] = useState(toVn(addDays(today, 1)));
  const [to, setTo] = useState(toVn(addDays(today, 7)));
  const [template, setTemplate] = useState<string[]>(DEFAULT);
  const [extra, setExtra] = useState<string[]>([]);
  const [custom, setCustom] = useState('');
  const [picked, setPicked] = useState<Record<string, string[]>>({});

  const range = useMemo(() => {
    const a = toIso(from); const b = toIso(to);
    if (!a || !b) return { days: [] as string[], error: 'Nhập ngày theo dạng dd/mm/yyyy.' };
    if (a < today) return { days: [], error: 'Từ ngày phải từ hôm nay trở đi.' };
    if (b < a) return { days: [], error: '“Đến ngày” phải sau “Từ ngày”.' };
    const days: string[] = [];
    for (let d = a; d <= b && days.length < MAX_DAYS; d = addDays(d, 1)) days.push(d);
    return { days, error: days.length >= MAX_DAYS && addDays(a, MAX_DAYS - 1) < b ? `Tối đa ${MAX_DAYS} ngày mỗi lần (đang lấy tới ${toVn(days[days.length - 1])}).` : '' };
  }, [from, to, today]);

  const times = useMemo(() => [...new Set([...BASE_TIMES, ...extra])].sort(), [extra]);
  const has = (d: string, t: string) => existing[d]?.some((x) => x.time === t);
  const toggle = (d: string, t: string) => setPicked((p) => { const cur = p[d] ?? []; return { ...p, [d]: cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t] }; });
  const fill = (filter: (wd: number) => boolean) => setPicked((p) => {
    const n = { ...p };
    for (const d of range.days) if (filter(new Date(`${d}T00:00:00Z`).getUTCDay())) n[d] = template.filter((t) => !has(d, t));
    return n;
  });
  const total = range.days.reduce((s, d) => s + (picked[d]?.length ?? 0), 0);

  return (
    <form action={addSlots} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <input type="hidden" name="room_id" value={roomId} /><input type="hidden" name="back" value={path} />
      {range.days.flatMap((d) => (picked[d] ?? []).map((t) => <input key={`${d}${t}`} type="hidden" name="slot" value={`${d}|${t}`} />))}

      <div className="form-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}>
        <label className="field">Từ ngày<DateInput value={from} onChange={(e) => setFrom(e.target.value)} invalid={!!range.error && !toIso(from)} /></label>
        <label className="field">Đến ngày<DateInput value={to} onChange={(e) => setTo(e.target.value)} invalid={!!range.error && !toIso(to)} /></label>
      </div>
      {range.error && <p className="error" role="alert" style={{ margin: 0 }}>{range.error}</p>}

      <details className="card" style={{ padding: 12 }} open>
        <summary style={{ cursor: 'pointer', fontWeight: 700, fontSize: 14 }}>Điền nhanh bằng giờ mẫu</summary>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 10 }}>
          <div className="checks">
            {times.map((t) => (
              <label key={t}><input type="checkbox" checked={template.includes(t)} onChange={() => setTemplate((x) => (x.includes(t) ? x.filter((y) => y !== t) : [...x, t]))} />{t}</label>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <input className="input" type="time" min="09:00" max="19:00" step={300} value={custom} onChange={(e) => setCustom(e.target.value)} aria-label="Giờ khác" style={{ height: 40, width: 140 }} />
            <button type="button" className="btn btn-sm" disabled={!/^\d{2}:\d{2}$/.test(custom) || custom < '09:00' || custom > '19:00'}
              onClick={() => { setExtra((x) => [...new Set([...x, custom])]); setTemplate((x) => [...new Set([...x, custom])]); setCustom(''); }}>+ Thêm giờ khác</button>
          </div>
          <div className="btn-row">
            <button type="button" className="btn btn-sm btn-primary" onClick={() => fill(() => true)}>Áp dụng cho mọi ngày</button>
            <button type="button" className="btn btn-sm" onClick={() => fill((w) => w >= 1 && w <= 5)}>Chỉ T2–T6</button>
            <button type="button" className="btn btn-sm" onClick={() => fill((w) => w === 0 || w === 6)}>Chỉ T7, CN</button>
            <button type="button" className="btn btn-sm" onClick={() => setPicked({})}>Bỏ chọn hết</button>
          </div>
        </div>
      </details>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {range.days.map((d) => (
          <div key={d} style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingBottom: 10, borderBottom: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <b style={{ fontSize: 14 }}>{label(d)}</b>
              <span className="small muted">{(picked[d]?.length ?? 0) ? `+${picked[d].length} giờ mới` : ''}{existing[d]?.length ? ` · đã có ${existing[d].length}` : ''}</span>
            </div>
            <div className="checks">
              {times.map((t) => {
                const ex = existing[d]?.find((x) => x.time === t);
                if (ex) return <label key={t} title={ex.busy ? 'Đã có lịch hẹn' : 'Đã mở'} style={{ background: ex.busy ? 'var(--brand-soft)' : 'var(--surface-sunken)', color: ex.busy ? 'var(--brand)' : 'var(--ink-muted)', cursor: 'default', borderStyle: 'dashed' }}>✓ {t}</label>;
                return <label key={t}><input type="checkbox" checked={picked[d]?.includes(t) ?? false} onChange={() => toggle(d, t)} />{t}</label>;
              })}
            </div>
          </div>
        ))}
      </div>

      <div style={{ position: 'sticky', bottom: 70, background: 'var(--surface)', paddingTop: 8 }}>
        <Submit disabled={!total} pending="Đang lưu…">{total ? `Mở ${total} giờ rảnh` : 'Chọn giờ cho từng ngày'}</Submit>
      </div>
      <span className="small muted">Ô nét đứt “✓” là giờ đã mở (màu xanh: đã có khách đặt). Giờ bắt đầu 09:00–19:00, mỗi buổi 60 phút.</span>
    </form>
  );
}

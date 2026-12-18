import Link from 'next/link';
import type { SlotView } from '@/lib/booking/queries';
import { bookableDays, dayKey, dayTile, fmtDay } from '@/lib/booking/time';

/** Số giờ còn chọn được theo từng ngày (giờ đang có người giữ không tính). */
export function countByDay(slots: SlotView[]) {
  const counts = new Map<string, number>();
  for (const s of slots) if (s.state !== 'held') counts.set(dayKey(s.starts_at), (counts.get(dayKey(s.starts_at)) ?? 0) + 1);
  return counts;
}

/** Dải ô ngày: "Hôm nay / Thứ 7", ngày, số giờ trống. Ngày hết giờ hiện mờ, không bấm được. */
export function DayStrip({ now, counts, selected, href, label = 'Chọn ngày xem' }: { now: Date; counts: Map<string, number>; selected?: string; href: (day: string) => string; label?: string }) {
  return (
    <nav className="bk-days" aria-label={label}>
      {bookableDays(now).map((d, i) => {
        const k = dayKey(d); const t = dayTile(d); const n = counts.get(k) ?? 0;
        const body = <><small>{i ? t.wd : 'Hôm nay'}</small><b>{t.dm}</b><small>{n ? `${n} giờ` : 'Hết giờ'}</small></>;
        return n
          ? <Link key={k} href={href(k)} className="bk-day" aria-current={k === selected ? 'date' : undefined} aria-label={`${fmtDay(d)}, ${n} giờ trống`}>{body}</Link>
          : <span key={k} className="bk-day off" aria-label={`${fmtDay(d)}, không còn giờ trống`}>{body}</span>;
      })}
    </nav>
  );
}

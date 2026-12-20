'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { holdSlot, rescheduleBooking } from '@/app/khach-actions';
import type { PickerDay, PickerSlot } from '@/lib/viewing';

function Go({ children, className, label }: { children: React.ReactNode; className?: string; label?: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" className={className} disabled={pending} aria-busy={pending} aria-label={label}>{pending ? <span className="spin" aria-hidden /> : children}</button>;
}

/** Biểu mẫu giữ chỗ (hoặc đổi lịch) cho một khung giờ. */
export function SlotForm({ slug, slotId, day, bookingId, children }: { slug: string; slotId: string; day: string; bookingId?: string; children: React.ReactNode }) {
  return (
    <form action={bookingId ? rescheduleBooking : holdSlot}>
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="slot_id" value={slotId} />
      <input type="hidden" name="ngay" value={day} />
      {bookingId && <input type="hidden" name="booking_id" value={bookingId} />}
      {children}
    </form>
  );
}

/**
 * Chọn ngày và giờ xem phòng.
 * - inline: trong trang phòng, tối đa 6 giờ, bấm giờ là giữ chỗ ngay.
 * - card: thẻ dính trên máy tính, chọn giờ rồi bấm nút đặt.
 * - full: trang chọn giờ, chia Sáng / Chiều / Tối.
 */
export function SlotPicker({ slug, days, mode, initialDay, bookingId }: { slug: string; days: PickerDay[]; mode: 'inline' | 'card' | 'full'; initialDay?: string; bookingId?: string }) {
  const name = useId();
  const strip = useRef<HTMLDivElement>(null);
  const first = days.find((d) => d.free) ?? days[0];
  const [key, setKey] = useState(days.find((d) => d.key === initialDay && d.free)?.key ?? first.key);
  const [picked, setPicked] = useState<PickerSlot | null>(null);
  const day = days.find((d) => d.key === key) ?? first;
  useEffect(() => {
    const el = strip.current, on = el?.querySelector<HTMLElement>('input:checked')?.parentElement;
    if (el && on) el.scrollLeft = on.offsetLeft - el.clientWidth / 2 + on.clientWidth / 2;
  }, []);

  const cell = (s: PickerSlot) => s.state === 'held'
    ? <button key={s.id} type="button" disabled>{s.time}<small>Đang giữ</small></button>
    : mode === 'card'
      ? <button key={s.id} type="button" aria-pressed={picked?.id === s.id} onClick={() => setPicked(s)}>{s.time}</button>
      : <SlotForm key={s.id} slug={slug} slotId={s.id} day={day.key} bookingId={bookingId}><Go label={`${s.time}, ${day.full}${s.state === 'mine' ? ', bạn đang giữ' : ''}`}>{s.time}{s.state === 'mine' && <small>Bạn đang giữ</small>}</Go></SlotForm>;

  return (
    <>
      <fieldset>
        <legend className="k-sr">Ngày xem</legend>
        <div className="k-days" ref={strip}>
          {days.map((d) => (
            <label key={d.key}>
              <input type="radio" name={name} checked={d.key === day.key} disabled={!d.free} aria-label={`${d.full}, ${d.free || 'không còn'} giờ trống`}
                onChange={() => { setKey(d.key); setPicked(null); }} />
              <span aria-hidden="true"><small>{d.name}</small><b>{d.date}</b><small>{d.free ? `${d.free} giờ` : 'Hết giờ'}</small></span>
            </label>
          ))}
        </div>
      </fieldset>
      {mode === 'full'
        ? (['Sáng', 'Chiều', 'Tối'] as const).map((part) => {
          const list = day.slots.filter((s) => s.part === part);
          return list.length > 0 && <div key={part}><h3 className="k-part">{part}</h3><div className="k-slots">{list.map(cell)}</div></div>;
        })
        : <div className="k-slots">{day.slots.slice(0, 6).map(cell)}</div>}
      {mode !== 'full' && day.slots.length > 6 && <Link className="btn k-ghost" href={`/p/${slug}/chon-gio?ngay=${day.key}`}>Xem tất cả giờ</Link>}
      {mode === 'card' && (picked
        ? <SlotForm slug={slug} slotId={picked.id} day={day.key}><Go className="btn btn-primary k-block">Đặt lịch {picked.time}, {day.name} {day.date}</Go></SlotForm>
        : <button type="button" className="btn btn-primary k-block" disabled>Chọn một giờ để đặt lịch</button>)}
    </>
  );
}

import { parseVnDate } from './time';

/** Gộp các ô tuỳ chọn (số người đi xem, người ở, ngày dọn vào) và ghi chú thành một ghi chú cho quản lý. */
export function bookingNote(form: { get(k: string): unknown }): string {
  const g = (k: string) => String(form.get(k) ?? '').trim();
  const viewers = g('viewers'), adults = g('adults'), kids = g('kids'), moveIn = g('move_in');
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(parseVnDate(moveIn) ?? moveIn);
  const facts = [
    /^\d$/.test(viewers) ? `Đi xem: ${viewers} người` : null,
    /^\d$/.test(adults) ? `Sẽ ở: ${adults === '4' ? '4+' : adults} người lớn${/^\d$/.test(kids) && kids !== '0' ? `, ${kids === '2' ? '2+' : kids} trẻ em` : ''}` : null,
    iso ? `Dọn vào: ${iso[3]}/${iso[2]}/${iso[1]}` : null,
  ].filter(Boolean).join(' · ');
  return [facts, g('note').slice(0, 500)].filter(Boolean).join('\n');
}

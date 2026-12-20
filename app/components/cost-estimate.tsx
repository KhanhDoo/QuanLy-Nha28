'use client';

import { useState } from 'react';
import { estimate, money, PROMO, type Fees } from '@/lib/viewing';

const PEOPLE: [number, string][] = [[1, '1'], [2, '2'], [3, '3 (có 1 bé)']];
const POWER: [number, string][] = [[100, 'Ít'], [200, 'Vừa'], [300, 'Nhiều']];

/** Ước tính tiền hằng tháng theo số người và mức dùng điện. */
export function CostEstimate({ fees, promo }: { fees: Fees; promo: boolean }) {
  const [people, setPeople] = useState(2);
  const [kwh, setKwh] = useState(200);
  const e = estimate(fees, people, kwh, promo);
  return (
    <div className="k-est">
      <h3 style={{ marginBottom: 12 }}>Ước tính cho bạn</h3>
      <fieldset><legend className="small">Số người ở</legend>
        <div className="k-seg">{PEOPLE.map(([n, t]) => (
          <label key={n}><input type="radio" name="est-people" checked={people === n} onChange={() => setPeople(n)} /><span>{t}</span></label>
        ))}</div>
      </fieldset>
      <fieldset><legend className="small">Mức dùng điện</legend>
        <div className="k-seg">{POWER.map(([v, t]) => (
          <label key={v}><input type="radio" name="est-power" checked={kwh === v} onChange={() => setKwh(v)} /><span>{t}<br />~{v} số</span></label>
        ))}</div>
      </fieldset>
      <div aria-live="polite">
        <div className="k-sum"><span>Tháng đầu{fees.deposit > 0 && `, gồm cọc ${money(fees.deposit)}`}</span><strong>{money(e.first)}</strong></div>
        {promo && <div className="k-sum"><span>Tháng 2 đến tháng {PROMO.months}</span><strong>{money(e.promoMonth)}</strong></div>}
        <div className="k-sum"><span>Từ tháng {promo ? PROMO.months + 1 : 2}</span><strong>{money(e.regular)}</strong></div>
      </div>
      <p className="small muted" style={{ marginTop: 8 }}>Ước tính{promo && ', đã tính ưu đãi'}. Tiền điện theo đồng hồ thực tế.</p>
    </div>
  );
}

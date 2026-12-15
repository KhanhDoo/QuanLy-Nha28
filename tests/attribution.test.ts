import { describe, expect, it } from 'vitest';
import { inAppBrowser, isPaid, parseTouch, sourceLabel, sourceReport, touchFrom, type SourceRow } from '@/lib/attribution';

const now = new Date('2026-12-10T03:00:00Z');
const UA_IG = 'Mozilla/5.0 (iPhone) AppleWebKit Instagram 300.0';
const site = (q = '') => new URL(`https://quanly-nha28.vercel.app/${q}`);

describe('touchFrom', () => {
  it('đọc utm', () => {
    const t = touchFrom(site('?utm_source=facebook&utm_medium=paid&utm_campaign=t12&utm_content=v1'), '', '', now)!;
    expect(t).toMatchObject({ s: 'facebook', m: 'paid', c: 't12', n: 'v1', at: now.toISOString() });
    expect(isPaid(t)).toBe(true);
  });
  it('fbclid → facebook nhưng không coi là quảng cáo', () => {
    const t = touchFrom(site('?fbclid=abc'), '', '', now)!;
    expect(t.s).toBe('facebook');
    expect(isPaid(t)).toBe(false);
  });
  it('gclid → google cpc', () => {
    const t = touchFrom(site('?gclid=x'), '', '', now)!;
    expect([t.s, t.m]).toEqual(['google', 'cpc']);
  });
  it('referrer ngoài, bỏ chính trang và trang đăng nhập', () => {
    expect(touchFrom(site(), 'https://www.chotot.com/abc', '', now)?.ref).toBe('chotot.com');
    expect(touchFrom(site(), 'https://quanly-nha28.vercel.app/p/101', '', now)).toBeNull();
    expect(touchFrom(site(), 'https://accounts.google.com/o/oauth2', '', now)).toBeNull();
    expect(touchFrom(site(), 'https://oauth.telegram.org/auth', '', now)).toBeNull();
  });
  it('trình duyệt trong app', () => {
    expect(inAppBrowser(UA_IG)).toBe('instagram');
    expect(inAppBrowser('Mozilla/5.0 Zalo iOS')).toBe('zalo');
    expect(inAppBrowser('Mozilla/5.0 Safari')).toBeUndefined();
    expect(touchFrom(site(), '', UA_IG, now)?.app).toBe('instagram');
  });
  it('không có gì → null', () => expect(touchFrom(site(), '', 'Mozilla/5.0', now)).toBeNull());
});

describe('parseTouch & sourceLabel', () => {
  it('đọc cookie đã mã hoá, bỏ rác', () => {
    const raw = encodeURIComponent(JSON.stringify({ s: 'zalo', at: now.toISOString() }));
    expect(parseTouch(raw)?.s).toBe('zalo');
    expect(parseTouch('%%%')).toBeNull();
    expect(parseTouch('{"s":"x"}')).toBeNull();
    expect(parseTouch(undefined)).toBeNull();
  });
  it('tên dễ đọc', () => {
    const at = now.toISOString();
    expect(sourceLabel(null)).toBe('Trực tiếp');
    expect(sourceLabel({ s: 'IG', at })).toBe('Instagram');
    expect(sourceLabel({ s: 'cho_tot', at })).toBe('Chợ Tốt');
    expect(sourceLabel({ s: 'shopee', at })).toBe('shopee');
    expect(sourceLabel({ s: 'chotot', at })).toBe('Chợ Tốt');
    expect(sourceLabel({ ref: 'l.facebook.com', at })).toBe('Facebook');
    expect(sourceLabel({ app: 'zalo', at })).toBe('Zalo');
    expect(sourceLabel({ ref: 'example.vn', at })).toBe('example.vn');
    expect(sourceLabel({ s: 'threads', at })).toBe('Threads');
    expect(sourceLabel({ ref: 'l.threads.net', at })).toBe('Threads');
    expect(sourceLabel({ s: 'moigioi', at })).toBe('Môi giới');
  });
});

describe('sourceReport', () => {
  const row = (p: Partial<SourceRow>): SourceRow => ({ status: 'confirmed', source: 'link', viewing_result: null, cancel_reason: null, attribution: null, first_touch: null, ...p });
  const fb = { s: 'facebook', m: 'paid', c: 't12', at: now.toISOString() };
  it('gom theo nguồn, bỏ giữ chỗ và bản đổi lịch', () => {
    const r = sourceReport([
      row({ attribution: { last: fb, first: null }, status: 'viewed', viewing_result: 'liked' }),
      row({ attribution: { last: fb, first: null }, status: 'cancelled' }),
      row({ attribution: { last: fb, first: null }, status: 'cancelled', cancel_reason: 'Đổi lịch' }),
      row({ first_touch: fb }),                     // lịch mới sau khi đổi: lấy nguồn đầu của khách
      row({ status: 'holding', attribution: { last: fb } }),
      row({ source: 'staff', attribution: { last: fb } }),
      row({ status: 'no_show' }),
    ]);
    expect(r.map((s) => [s.label, s.bookings])).toEqual([['Facebook', 3], ['Quản lý đặt giúp', 1], ['Trực tiếp', 1]]);
    expect(r[0]).toMatchObject({ viewed: 1, liked: 1, cancelled: 1, paid: 3, campaigns: { t12: 3 } });
    expect(r[2].noShow).toBe(1);
  });
});

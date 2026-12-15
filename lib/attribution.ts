/**
 * Nguồn khách (dùng chung trình duyệt + máy chủ). Trình duyệt ghi cookie khi khách vào trang;
 * khi khách chốt lịch, máy chủ đọc cookie và lưu vào lịch hẹn.
 */

export interface Touch {
  s?: string;   // utm_source
  m?: string;   // utm_medium
  c?: string;   // utm_campaign
  n?: string;   // utm_content
  ref?: string; // tên miền trang dẫn tới
  app?: string; // trình duyệt trong ứng dụng: facebook | instagram | zalo | tiktok | messenger
  at: string;   // ISO
}
export interface Attribution { last: Touch | null; first: Touch | null }

export const COOKIE_LAST = 'n28_lt';  // lần đến gần nhất có nguồn (ghi đè)
export const COOKIE_FIRST = 'n28_ft'; // lần đến đầu tiên (không ghi đè)
export const COOKIE_DAYS = 30;

/** Trang đăng nhập / xác thực: không phải nguồn khách. */
const AUTH_HOSTS = /(^|\.)(accounts\.google\.[a-z.]+|accounts\.youtube\.com|oauth\.telegram\.org|supabase\.co|vercel\.app|vercel\.com)$/;

const clip = (v: string | null | undefined, n = 80) => (v ? v.trim().slice(0, n) || undefined : undefined);

/** Ứng dụng đang mở trang (Facebook/Instagram/Zalo thường không gửi trang dẫn tới, nhưng để lại dấu trong User-Agent). */
export function inAppBrowser(ua: string): string | undefined {
  if (/Instagram/i.test(ua)) return 'instagram';
  if (/FBAN|FBAV|FB_IAB|FBIOS/i.test(ua)) return /Messenger|FBAN\/MessengerForiOS|Orca/i.test(ua) ? 'messenger' : 'facebook';
  if (/Zalo/i.test(ua)) return 'zalo';
  if (/musical_ly|TikTok|BytedanceWebview/i.test(ua)) return 'tiktok';
  return undefined;
}

/** Đọc nguồn từ địa chỉ trang, trang dẫn tới và User-Agent. Trả null nếu là truy cập trực tiếp / nội bộ. */
export function touchFrom(url: URL, referrer: string, ua: string, now = new Date()): Touch | null {
  const q = url.searchParams;
  let ref: string | undefined;
  try { const h = referrer ? new URL(referrer).hostname.replace(/^www\./, '') : ''; ref = h && h !== url.hostname.replace(/^www\./, '') && !AUTH_HOSTS.test(h) ? h : undefined; } catch { ref = undefined; }
  const t: Touch = {
    s: clip(q.get('utm_source')) ?? (q.get('fbclid') ? 'facebook' : q.get('gclid') ? 'google' : q.get('ttclid') ? 'tiktok' : undefined),
    m: clip(q.get('utm_medium')) ?? (q.get('gclid') || q.get('ttclid') ? 'cpc' : undefined), // fbclid có cả ở bài đăng thường: không coi là quảng cáo
    c: clip(q.get('utm_campaign')),
    n: clip(q.get('utm_content')),
    ref: clip(ref, 60),
    app: inAppBrowser(ua),
    at: now.toISOString(),
  };
  return t.s || t.c || t.ref || t.app ? t : null;
}

export function parseTouch(raw: string | undefined | null): Touch | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(decodeURIComponent(raw)) as Touch;
    return v && typeof v === 'object' && typeof v.at === 'string' ? v : null;
  } catch { return null; }
}

const HOSTS: [RegExp, string][] = [
  [/(^|\.)instagram\.com$/, 'Instagram'], [/(^|\.)(facebook\.com|fb\.com|fb\.me|messenger\.com)$/, 'Facebook'],
  [/(^|\.)zalo\.(me|vn)$|zaloapp/, 'Zalo'], [/(^|\.)chotot\.com$/, 'Chợ Tốt'], [/(^|\.)google\./, 'Google'],
  [/(^|\.)tiktok\.com$/, 'TikTok'], [/(^|\.)batdongsan\.com\.vn$/, 'Batdongsan'], [/(^|\.)t\.me$|telegram/, 'Telegram'], [/(^|\.)threads\.(net|com)$/, 'Threads'],
];
const NAMES: Record<string, string> = {
  facebook: 'Facebook', fb: 'Facebook', messenger: 'Facebook', instagram: 'Instagram', ig: 'Instagram', zalo: 'Zalo',
  chotot: 'Chợ Tốt', google: 'Google', tiktok: 'TikTok', telegram: 'Telegram', batdongsan: 'Batdongsan', threads: 'Threads', moigioi: 'Môi giới', banner: 'Băng rôn / QR',
};

/** Tên nguồn dễ đọc cho báo cáo: Facebook, Instagram, Zalo, Chợ Tốt, Google, TikTok, … hoặc "Trực tiếp". */
export function sourceLabel(t: Touch | null | undefined): string {
  if (!t) return 'Trực tiếp';
  const s = t.s?.toLowerCase().replace(/[\s_-]+/g, '');
  if (s) return NAMES[s] ?? t.s!;
  if (t.ref) for (const [re, name] of HOSTS) if (re.test(t.ref)) return name;
  if (t.app) return NAMES[t.app] ?? t.app;
  return t.ref ?? 'Trực tiếp';
}

/** Có trả tiền không: utm_medium cpc/paid/ads hoặc có mã nhấp quảng cáo. */
export const isPaid = (t: Touch | null | undefined) => !!t?.m && /^(cpc|ppc|paid|ads?|paidsocial|paid_social)$/i.test(t.m);

/* ---------- Báo cáo nguồn khách (thuần, để test được) ---------- */
export interface SourceRow {
  status: string;
  source: string;                  // 'link' | 'staff'
  viewing_result: string | null;
  cancel_reason: string | null;
  attribution: { last?: unknown; first?: unknown } | null;
  first_touch: unknown;            // customers.first_touch
}
export interface SourceStat { label: string; bookings: number; viewed: number; liked: number; noShow: number; cancelled: number; paid: number; campaigns: Record<string, number> }

const asTouch = (v: unknown): Touch | null => (v && typeof v === 'object' ? (v as Touch) : null);

/** Gom lịch hẹn theo nguồn. Bỏ giữ chỗ/hết hạn và bản ghi cũ do "Đổi lịch" để không đếm trùng. */
export function sourceReport(rows: SourceRow[]): SourceStat[] {
  const map = new Map<string, SourceStat>();
  for (const r of rows) {
    if (r.status === 'holding' || r.status === 'expired') continue;
    if (r.status === 'cancelled' && r.cancel_reason === 'Đổi lịch') continue;
    const t = asTouch(r.attribution?.last) ?? asTouch(r.attribution?.first) ?? asTouch(r.first_touch);
    const label = r.source === 'staff' ? 'Quản lý đặt giúp' : sourceLabel(t);
    const s = map.get(label) ?? { label, bookings: 0, viewed: 0, liked: 0, noShow: 0, cancelled: 0, paid: 0, campaigns: {} };
    s.bookings++;
    if (r.status === 'viewed') s.viewed++;
    if (r.viewing_result === 'liked') s.liked++;
    if (r.status === 'no_show' || r.viewing_result === 'no_show') s.noShow++;
    if (r.status === 'cancelled') s.cancelled++;
    if (r.source !== 'staff' && isPaid(t)) s.paid++;
    if (r.source !== 'staff' && t?.c) s.campaigns[t.c] = (s.campaigns[t.c] ?? 0) + 1;
    map.set(label, s);
  }
  return [...map.values()].sort((a, b) => b.bookings - a.bookings);
}

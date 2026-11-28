import { NextResponse, type NextRequest } from 'next/server';
import { createSupabaseServer } from '@/lib/supabase/server';
import { staffDeps } from '@/lib/auth/server';
import { startChallenge } from '@/lib/auth/staff-login';
import { safeNextPath } from '@/lib/safe-redirect';
import { ensureCustomer } from '@/lib/auth/customer';
import { EmailError } from '@/lib/notify/email';

/** Google trả người dùng về đây sau khi đăng nhập. */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const next = safeNextPath(url.searchParams.get('next'), '/lich-hen');
  const to = (path: string) => NextResponse.redirect(new URL(path, url.origin));
  if (!code) return to(next.startsWith('/quan-ly') ? '/quan-ly/dang-nhap?loi=google' : `/dang-nhap?loi=google&next=${encodeURIComponent(next)}`);

  const supabase = createSupabaseServer();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    console.error('[auth/callback] đổi mã Google thất bại', error?.code, error?.message);
    const ma = encodeURIComponent((error?.code ?? 'unknown').slice(0, 40));
    return to(next.startsWith('/quan-ly') ? `/quan-ly/dang-nhap?loi=google&ma=${ma}` : `/dang-nhap?loi=google&ma=${ma}&next=${encodeURIComponent(next)}`);
  }

  if (next.startsWith('/quan-ly')) {
    const u = data.user;
    let r: Awaited<ReturnType<typeof startChallenge>>;
    try {
      r = await startChallenge(staffDeps(), { userId: u.id, email: u.email, emailVerified: !!u.email_confirmed_at });
    } catch (e) {
      console.error('[staff-login] không gửi được mã', e);
      const msg = e instanceof Error ? e.message : '';
      const reason = e instanceof EmailError ? 'email' : /STAFF_CODE_SECRET/.test(msg) ? 'cau-hinh' : 'he-thong';
      const detail = e instanceof EmailError ? `&chi-tiet=${encodeURIComponent(e.detail.slice(0, 240))}` : '';
      return to(`/quan-ly/dang-nhap?loi=${reason}${detail}`);
    }
    if (!r.ok && r.reason === 'not_allowed') {
      await supabase.auth.signOut();
      return to('/quan-ly/khong-co-quyen');
    }
    if (!r.ok) return to(`/quan-ly/xac-nhan?loi=${r.reason}`);
    return to('/quan-ly/xac-nhan');
  }
  // Khách: tạo hồ sơ lần đầu; chưa có số điện thoại thì hỏi trước.
  const customer = await ensureCustomer(data.user);
  if (!customer.phone) return to(`/tai-khoan?next=${encodeURIComponent(next)}`);
  return to(next);
}

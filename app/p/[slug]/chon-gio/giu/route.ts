import { NextResponse, type NextRequest } from 'next/server';
import { requireCustomer } from '@/lib/auth/customer';
import { holdAndNext } from '@/lib/booking/hold';
import { PENDING_HOLD_COOKIE, decodePendingHold, pickPath, resumePath } from '@/lib/booking/pending-hold';

export const dynamic = 'force-dynamic';

/** Sau khi đăng nhập: giữ đúng giờ khách đã bấm lúc chưa đăng nhập (AC-DATLICH-01.3). */
export async function GET(req: NextRequest, { params }: { params: { slug: string } }) {
  // Chưa đăng nhập hoặc thiếu số điện thoại thì đi tiếp các bước đó, rồi quay lại đây. Cookie còn nguyên.
  const c = await requireCustomer(resumePath(params.slug));
  const p = decodePendingHold(req.cookies.get(PENDING_HOLD_COOKIE)?.value);
  const to = p && p.slug === params.slug ? await holdAndNext(c.id, p.slug, p.slotId, p.day) : pickPath(params.slug);
  // Đường dẫn tương đối: giữ đúng tên miền khách đang mở (req.url có thể là tên máy nội bộ).
  const res = new NextResponse(null, { status: 303, headers: { location: to } });
  res.cookies.delete(PENDING_HOLD_COOKIE);
  return res;
}

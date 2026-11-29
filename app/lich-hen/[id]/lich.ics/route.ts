import { NextResponse } from 'next/server';
import { currentUser } from '@/lib/auth/server';
import { ensureCustomer } from '@/lib/auth/customer';
import { getBookingForCustomer } from '@/lib/booking/queries';
import { icsFile } from '@/lib/booking/links';
import { siteUrl } from '@/lib/env';

export const dynamic = 'force-dynamic';

/** Tải tệp lịch .ics cho lịch xem phòng của chính khách (thêm vào Lịch iPhone / Outlook). */
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const user = await currentUser();
  if (!user) return NextResponse.redirect(`${siteUrl()}/dang-nhap?next=${encodeURIComponent(`/lich-hen/${params.id}`)}`);
  const c = await ensureCustomer(user);
  const b = await getBookingForCustomer(params.id, c.id);
  if (!b || !['confirmed', 'room_held'].includes(b.status)) return new NextResponse('Không tìm thấy lịch hẹn', { status: 404 });
  const body = icsFile({
    title: `Xem ${b.room.name} · Nhà 28`, start: b.starts_at, end: b.ends_at, location: b.room.address, uid: `${b.id}@nha28`,
    details: `Lịch xem phòng ${b.room.name}. Đổi hoặc huỷ: ${siteUrl()}/lich-hen/${b.id}`,
  });
  return new NextResponse(body, { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': `attachment; filename="xem-phong-${b.room.slug}.ics"` } });
}

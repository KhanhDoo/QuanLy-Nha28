import Link from 'next/link';
import { TrackEvent } from '@/app/components/track-event';
import type { Metadata } from 'next';
import { customerSignIn } from '@/app/khach-actions';
import { safeNextPath } from '@/lib/safe-redirect';
import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth/server';
import { cookies } from 'next/headers';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { PENDING_HOLD_COOKIE, decodePendingHold, pickPath, resumePath } from '@/lib/booking/pending-hold';
import { fmtDay, fmtTime } from '@/lib/booking/time';
import { getRoomBySlug } from '@/lib/booking/queries';
import { roomShareImage, roomShareTitle, roomSlugInPath, shareTags } from '@/lib/share';

/** Giờ khách vừa bấm trước khi đăng nhập, để nhắc lại trên trang này. Lỗi thì bỏ qua. */
async function chosenSlot(next: string) {
  const p = decodePendingHold(cookies().get(PENDING_HOLD_COOKIE)?.value);
  if (!p || next !== resumePath(p.slug)) return null;
  const { data } = await createSupabaseAdmin().from('availability_slots').select('starts_at, room:rooms(name)').eq('id', p.slotId).maybeSingle();
  if (!data) return null;
  const at = new Date(data.starts_at as string);
  const room = (data.room as { name?: string } | null)?.name ?? '';
  return { text: `${fmtTime(at)}, ${fmtDay(at)}${room ? ` · ${room}` : ''}`, back: pickPath(p.slug, p.day) };
}

/** Khách hay chép đường dẫn khi đang ở bước đăng nhập: vẫn hiện đúng phòng đang xem. */
export async function generateMetadata({ searchParams }: { searchParams: { next?: string } }): Promise<Metadata> {
  const title = 'Đăng nhập để đặt lịch';
  const description = 'Đăng nhập một lần để đặt, đổi hoặc huỷ lịch xem phòng tại Nhà 28.';
  const slug = roomSlugInPath(typeof searchParams.next === 'string' ? searchParams.next : null);
  const room = slug ? await getRoomBySlug(slug).catch(() => null) : null;
  return { title, ...shareTags(room
    ? { title: `Đặt lịch xem ${roomShareTitle(room)}`, description, image: roomShareImage(room), alt: room.name }
    : { title: 'Đăng nhập để đặt lịch xem phòng · Nhà 28', description }) };
}

export const dynamic = 'force-dynamic';

export default async function Page({ searchParams }: { searchParams: { next?: string; loi?: string } }) {
  const next = safeNextPath(searchParams.next, '/lich-hen');
  if (await currentUser()) redirect(next);
  const slot = await chosenSlot(next);
  return (
    <main className="page">
      <TrackEvent name="login_viewed" props={{ next: searchParams.next ?? null }} />
      <h1 className="h1">Đăng nhập để đặt lịch</h1>
      <p className="muted" style={{ margin: 0 }}>Đăng nhập một lần để đặt, đổi hoặc huỷ lịch xem phòng.</p>
      {slot && (
        <div className="note">
          Giờ bạn chọn: <b>{slot.text}</b>. Đăng nhập xong, giờ này được giữ cho bạn 15 phút. <Link href={slot.back}>Chọn giờ khác</Link>
        </div>
      )}
      {searchParams.loi && <p className="error">Không đăng nhập được với Google. Vui lòng thử lại.</p>}
      <a className="btn btn-primary" href={`/dang-nhap/telegram/bat-dau?next=${encodeURIComponent(next)}`}>✈️ Tiếp tục với Telegram</a>
      {process.env.SMS_LOGIN_ENABLED === '1' && <Link className="btn" href={`/dang-nhap/so-dien-thoai?next=${encodeURIComponent(next)}`}>📱 Nhận mã qua SMS</Link>}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--ink-subtle)', fontSize: 13 }}><hr className="hr" style={{ flex: 1 }} />hoặc<hr className="hr" style={{ flex: 1 }} /></div>
      <form action={customerSignIn}>
        <input type="hidden" name="next" value={next} />
        <button className="btn" type="submit">Tiếp tục với Google</button>
      </form>
      <p className="note">Đăng nhập bằng Telegram: bạn chỉ cần bấm chia sẻ số điện thoại, không cần nhập mã. Quản lý dùng số này để gọi hoặc nhắn Zalo nhắc lịch xem phòng.</p>
    </main>
  );
}

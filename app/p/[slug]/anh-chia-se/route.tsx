import { ImageResponse } from 'next/og';
import { getRoomBySlug } from '@/lib/booking/queries';

export const dynamic = 'force-dynamic';

const W = 1200;
const H = 630;

/**
 * Ảnh xem trước khi chia sẻ đường dẫn (Messenger, Facebook, Zalo…): ảnh bìa cắt đúng 1200×630, kích thước cố định
 * để Messenger hiện ảnh ngay lần chia sẻ đầu. Lưu bộ nhớ đệm lâu; đổi ảnh bìa thì đường dẫn ảnh đổi theo (?v=).
 */
export async function GET(_req: Request, { params }: { params: { slug: string } }) {
  const room = await getRoomBySlug(params.slug);
  const cover = room?.photos[0];
  const res = new ImageResponse(
    cover ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={cover} width={W} height={H} style={{ width: W, height: H, objectFit: 'cover' }} alt="" />
    ) : (
      <div style={{ width: W, height: H, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1a1a1a', color: '#fff', fontSize: 96, fontWeight: 700 }}>Nha 28</div>
    ),
    { width: W, height: H },
  );
  res.headers.set('Cache-Control', 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400');
  return res;
}

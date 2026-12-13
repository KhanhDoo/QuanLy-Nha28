import { ImageResponse } from 'next/og';
import { getHomeData } from '@/lib/building';

export const dynamic = 'force-dynamic';

const W = 1200;
const H = 630;

/** Ảnh xem trước khi chia sẻ trang chủ: ảnh bìa tòa nhà cắt đúng 1200×630 (Messenger/Zalo/Facebook hiện ngay). */
export async function GET() {
  let cover: string | null = null;
  try {
    const { photos, rooms } = await getHomeData();
    cover = photos[0]?.url ?? rooms.find((r) => r.cover)?.cover ?? null;
  } catch { cover = null; }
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

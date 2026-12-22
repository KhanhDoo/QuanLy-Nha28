import { getHomeData } from '@/lib/building';
import { shareImage } from '@/lib/share-image';

export const dynamic = 'force-dynamic';

/** Ảnh xem trước của trang chủ và các trang không gắn với một phòng: ảnh bìa tòa nhà. */
export async function GET() {
  const cover = await getHomeData().then(({ photos, rooms }) => photos[0]?.url ?? rooms.find((r) => r.cover)?.cover ?? null).catch(() => null);
  return shareImage(cover, true);
}

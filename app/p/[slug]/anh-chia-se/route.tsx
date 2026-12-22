import { getRoomBySlug } from '@/lib/booking/queries';
import { shareImage } from '@/lib/share-image';

export const dynamic = 'force-dynamic';

/** Ảnh xem trước của một phòng: ảnh bìa phòng. Đổi ảnh bìa thì đường dẫn ảnh đổi theo (?v=). */
export async function GET(_req: Request, { params }: { params: { slug: string } }) {
  const room = await getRoomBySlug(params.slug);
  return shareImage(room?.photos[0]);
}

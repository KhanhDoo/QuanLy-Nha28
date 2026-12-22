import 'server-only';
import { ImageResponse } from 'next/og';

const W = 1200;
const H = 630;
const CACHE = 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400';

/**
 * Ảnh xem trước 1200×630 dạng JPEG (khoảng 100–250 KB): ảnh PNG hơn 1 MB tải chậm, có ứng dụng nhắn tin bỏ qua.
 * `focus`: ảnh dọc bị cắt nhiều, chọn phần có nhiều chi tiết thay vì luôn lấy giữa ảnh.
 */
export async function shareImage(cover: string | null | undefined, focus = false): Promise<Response> {
  if (cover) {
    try {
      const src = await fetch(cover, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
      if (!src.ok) throw new Error(`HTTP ${src.status}`);
      const { default: sharp } = await import('sharp');
      const jpg = await sharp(Buffer.from(await src.arrayBuffer())).rotate()
        .resize(W, H, { fit: 'cover', position: focus ? 'entropy' : 'centre' })
        .jpeg({ quality: 80, mozjpeg: true }).toBuffer();
      return new Response(new Uint8Array(jpg), { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': CACHE } });
    } catch (e) {
      console.error('[ảnh chia sẻ]', e);
    }
  }
  // Không có ảnh, hoặc lỗi tạm thời khi xử lý ảnh: vẫn trả một ảnh hợp lệ, nhưng chỉ lưu 1 phút để lần sau thử lại.
  const res = new ImageResponse(
    <div style={{ width: W, height: H, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1a1a1a', color: '#fff', fontSize: 96, fontWeight: 700 }}>Nha 28</div>,
    { width: W, height: H },
  );
  res.headers.set('Cache-Control', 'public, max-age=60, s-maxage=60');
  return res;
}

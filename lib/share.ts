import type { Metadata } from 'next';
import { formatVnd } from '@/lib/booking/time';

/**
 * Thẻ xem trước khi gửi đường dẫn qua Zalo, Messenger, Facebook, Telegram (Open Graph).
 * Mọi trang khách mở được đều phải có đủ: tiêu đề, mô tả, ảnh 1200×630.
 */
export const HOME_SHARE_IMAGE = '/anh-chia-se';
export const DEFAULT_SHARE_TITLE = 'Nhà 28 · Căn hộ dịch vụ';
export const DEFAULT_SHARE_TEXT = 'Xem ảnh, giá thuê và đặt lịch xem phòng tại Nhà 28.';

export interface ShareInput { title: string; description: string; url?: string; image?: string; alt?: string; siteName?: string }

export function shareTags({ title, description, url, image = HOME_SHARE_IMAGE, alt = 'Nhà 28', siteName = 'Nhà 28' }: ShareInput): Pick<Metadata, 'description' | 'openGraph' | 'twitter'> {
  return {
    description,
    openGraph: { type: 'website', siteName, locale: 'vi_VN', ...(url ? { url } : {}), title, description, images: [{ url: image, width: 1200, height: 630, alt }] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

export interface ShareRoom { slug: string; name: string; price_vnd: number | null; area_m2: number | null; photos: string[] }

/** Đổi ảnh bìa thì ?v= đổi theo, để Messenger/Zalo lấy ảnh mới. */
export const coverVersion = (cover: string) => encodeURIComponent(cover.split('/').pop()!.replace(/\.\w+$/, ''));

/** Ảnh xem trước của phòng; phòng chưa có ảnh thì dùng ảnh tòa nhà. */
export const roomShareImage = (r: Pick<ShareRoom, 'slug' | 'photos'>) =>
  r.photos[0] ? `/p/${r.slug}/anh-chia-se?v=${coverVersion(r.photos[0])}` : HOME_SHARE_IMAGE;

export const roomShareTitle = (r: ShareRoom) =>
  [r.name, r.price_vnd ? `${formatVnd(r.price_vnd)}/tháng` : null, r.area_m2 ? `${r.area_m2} m²` : null].filter(Boolean).join(' · ');

/** Đường dẫn nội bộ (ví dụ `next` của trang đăng nhập) thuộc phòng nào. */
export function roomSlugInPath(path: string | null | undefined): string | null {
  return /^\/p\/([a-z0-9-]{1,80})(?:[/?#]|$)/i.exec(path ?? '')?.[1] ?? null;
}

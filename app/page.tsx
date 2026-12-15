import type { Metadata } from 'next';
import { DEFAULT_BUILDING, getHomeData, type Building, type BuildingPhoto, type HomeRoom } from '@/lib/building';
import { amenityList } from '@/lib/building-shared';
import { HomeView } from './home-view';

// Trang khách bấm từ quảng cáo: dựng sẵn và làm mới tối đa mỗi phút (đổi ảnh/thông tin trong trang quản lý thì làm mới ngay).
export const revalidate = 60;

const configured = () => !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.SUPABASE_SERVICE_ROLE_KEY;

async function load(): Promise<{ building: Building; photos: BuildingPhoto[]; rooms: HomeRoom[] }> {
  if (!configured()) return { building: DEFAULT_BUILDING, photos: [], rooms: [] }; // máy build chưa có biến môi trường
  return getHomeData();
}

export async function generateMetadata(): Promise<Metadata> {
  const { building, photos, rooms } = await load();
  const cover = photos[0]?.url ?? rooms.find((r) => r.cover)?.cover ?? null;
  // Ảnh chia sẻ cố định 1200×630; đổi ảnh bìa thì ?v= đổi theo để Messenger/Zalo lấy ảnh mới.
  const image = cover ? `/anh-chia-se?v=${encodeURIComponent(cover.split('/').pop()!.replace(/\.\w+$/, ''))}` : null;
  const free = rooms.filter((r) => r.tone === 'ok').length;
  const title = building.area_label ? `${building.name} · ${building.area_label}` : building.name;
  const about = (building.description ?? '').replace(/\s+/g, ' ').trim();
  const lead = about.length > 150 ? `${about.slice(0, about.lastIndexOf(' ', 147))}…` : about;
  const description = [free ? `Còn ${free} phòng trống.` : null, lead || 'Xem ảnh và đặt lịch xem phòng.'].filter(Boolean).join(' ');
  const images = image ? [{ url: image, width: 1200, height: 630, alt: building.name }] : undefined;
  return {
    title: { absolute: building.name },
    description,
    alternates: { canonical: '/' },
    openGraph: { type: 'website', siteName: building.name, locale: 'vi_VN', url: '/', title, description, ...(images ? { images } : {}) },
    twitter: { card: images ? 'summary_large_image' : 'summary', title, description, ...(image ? { images: [image] } : {}) },
  };
}

/** Dữ liệu có cấu trúc cho Google (tên, địa chỉ, toạ độ, ảnh, khoảng giá): giúp hiện đúng trên Google Tìm kiếm/Maps. */
function structuredData({ building, photos, rooms }: Awaited<ReturnType<typeof load>>) {
  const site = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://quanly-nha28.vercel.app').replace(/\/$/, '');
  const prices = rooms.map((r) => r.price_vnd).filter((p): p is number => typeof p === 'number' && p > 0);
  const fmt = (n: number) => `${(n / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} triệu`;
  const phone = /zalo\.me\/(0\d{9})/.exec(building.zalo_url ?? '')?.[1];
  return {
    '@context': 'https://schema.org',
    '@type': 'ApartmentComplex',
    name: building.name,
    url: site,
    description: (building.description ?? '').replace(/\s+/g, ' ').trim() || undefined,
    image: photos.slice(0, 5).map((p) => p.url),
    ...(building.address ? { address: { '@type': 'PostalAddress', streetAddress: building.address, addressLocality: 'TP. Thủ Đức', addressRegion: 'TP. Hồ Chí Minh', addressCountry: 'VN' } } : {}),
    ...(building.map_lat != null && building.map_lng != null ? { geo: { '@type': 'GeoCoordinates', latitude: building.map_lat, longitude: building.map_lng } } : {}),
    ...(phone ? { telephone: `+84${phone.slice(1)}` } : {}),
    ...(prices.length ? { priceRange: prices.length > 1 ? `${fmt(Math.min(...prices))} – ${fmt(Math.max(...prices))}/tháng` : `${fmt(prices[0])}/tháng` } : {}),
    numberOfAvailableAccommodationUnits: rooms.filter((r) => r.tone === 'ok').length,
    amenityFeature: amenityList(building.amenities).map((a) => ({ '@type': 'LocationFeatureSpecification', name: a.label, value: true })),
  };
}

export default async function Home() {
  const data = await load();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(data)).replace(/</g, '\\u003c') }} />
      <HomeView {...data} />
    </>
  );
}

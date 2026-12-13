import type { Metadata } from 'next';
import { DEFAULT_BUILDING, getHomeData, type Building, type BuildingPhoto, type HomeRoom } from '@/lib/building';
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

export default async function Home() {
  return <HomeView {...await load()} />;
}

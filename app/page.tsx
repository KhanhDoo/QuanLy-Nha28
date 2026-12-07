import type { Metadata } from 'next';
import { DEFAULT_BUILDING, getBuilding, listHomeRooms, type Building, type BuildingPhoto, type HomeRoom } from '@/lib/building';
import { HomeView } from './home-view';

// Trang khách bấm từ quảng cáo: dựng sẵn và làm mới tối đa mỗi phút (đổi ảnh/thông tin trong trang quản lý thì làm mới ngay).
export const revalidate = 60;

const configured = () => !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.SUPABASE_SERVICE_ROLE_KEY;

async function load(): Promise<{ building: Building; photos: BuildingPhoto[]; rooms: HomeRoom[] }> {
  if (!configured()) return { building: DEFAULT_BUILDING, photos: [], rooms: [] }; // máy build chưa có biến môi trường
  const [{ building, photos }, rooms] = await Promise.all([getBuilding(), listHomeRooms()]);
  return { building, photos, rooms };
}

export async function generateMetadata(): Promise<Metadata> {
  const { building, photos, rooms } = await load();
  const cover = photos[0]?.url ?? rooms.find((r) => r.cover)?.cover ?? null;
  const description = [building.area_label, 'Xem ảnh và đặt lịch xem phòng.'].filter(Boolean).join(' · ');
  return {
    title: { absolute: building.name },
    description,
    alternates: { canonical: '/' },
    openGraph: { type: 'website', siteName: building.name, locale: 'vi_VN', url: '/', title: building.name, description, ...(cover ? { images: [{ url: cover, alt: building.name }] } : {}) },
    twitter: { card: cover ? 'summary_large_image' : 'summary', title: building.name, description, ...(cover ? { images: [cover] } : {}) },
  };
}

export default async function Home() {
  return <HomeView {...await load()} />;
}

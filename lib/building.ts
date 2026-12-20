import 'server-only';
import { cache } from 'react';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { requireEnv, supabaseUrl } from '@/lib/env';
import { isSchemaMissing } from '@/lib/staff/scope';
import { roomTraits } from './home';
import { homeRoomState, type Nearby } from './building-shared';

export interface Building {
  name: string;
  area_label: string | null;
  address: string | null;
  map_url: string | null;
  map_lat: number | null;
  map_lng: number | null;
  zalo_url: string | null;
  amenities: string[];
  description: string | null;
  nearby: Nearby[];
}
export interface BuildingPhoto { id: string; url: string; label: string | null; storage_path: string }
export interface HomeRoom { slug: string; name: string; cover: string | null; price_vnd?: number | null; area_m2?: number | null; traits?: string[]; label: string; tone: 'ok' | 'wait'; clickable: boolean }

export const DEFAULT_BUILDING: Building = { name: 'Nhà 28', area_label: null, address: null, map_url: null, map_lat: null, map_lng: null, zalo_url: null, amenities: [], description: null, nearby: [] };
export const BUILDING_PREFIX = 'building';

const publicUrl = (path: string) => createSupabaseAdmin().storage.from('room-photos').getPublicUrl(path).data.publicUrl;

/** Thông tin tòa nhà + ảnh. Cơ sở dữ liệu chưa nâng cấp (chưa có bảng) thì trả giá trị mặc định. */
export const getBuilding = cache(async (db: SupabaseClient = createSupabaseAdmin()): Promise<{ building: Building; photos: BuildingPhoto[]; ready: boolean }> => {
  const BASE = 'name, area_label, address, map_url, map_lat, map_lng, zalo_url, amenities';
  const [b0, p] = await Promise.all([
    db.from('building').select(`${BASE}, description, nearby`).eq('id', 1).maybeSingle(),
    db.from('building_photos').select('id, storage_path, label, sort').order('sort').order('created_at'),
  ]);
  // Chưa chạy migration 12 (chưa có cột giới thiệu / xung quanh): vẫn đọc các cột cũ.
  const b = isSchemaMissing(b0.error) ? await db.from('building').select(BASE).eq('id', 1).maybeSingle() : b0;
  if (isSchemaMissing(b.error) || isSchemaMissing(p.error)) return { building: DEFAULT_BUILDING, photos: [], ready: false };
  if (b.error) throw new Error(`Không đọc được thông tin tòa nhà: ${b.error.message}`);
  const photos = (p.data ?? []).map((x) => ({ id: x.id as string, storage_path: x.storage_path as string, label: (x.label as string | null) ?? null, url: publicUrl(x.storage_path as string) }));
  const row = (b.data ?? {}) as Partial<Building> & { nearby?: unknown };
  const nearby = Array.isArray(row.nearby) ? (row.nearby as Nearby[]).filter((n) => n && typeof n.name === 'string') : [];
  return { building: { ...DEFAULT_BUILDING, ...row, amenities: row.amenities ?? [], description: row.description ?? null, nearby }, photos, ready: true };
});

/** Phòng hiện ở trang chủ: đường dẫn đang bật và chưa cho thuê; phòng trống trước, rồi theo tên. */
export async function listHomeRooms(db: SupabaseClient = createSupabaseAdmin()): Promise<HomeRoom[]> {
  const { data, error } = await db.from('rooms').select('slug, name, status, link_enabled, price_vnd, area_m2, amenities, room_photos(storage_path, sort)').eq('link_enabled', true).neq('status', 'da_thue').order('name');
  if (error) throw new Error(`Không đọc được danh sách phòng: ${error.message}`);
  const rank = { ok: 0, wait: 1 } as const;
  return (data ?? []).flatMap((r) => {
    const st = homeRoomState(r.status as string);
    if (!st) return [];
    const first = ((r.room_photos ?? []) as { storage_path: string; sort: number }[]).sort((a, b) => a.sort - b.sort)[0];
    return [{ slug: r.slug as string, name: r.name as string, price_vnd: (r.price_vnd as number | null) ?? null, area_m2: (r.area_m2 as number | null) ?? null, traits: roomTraits((r.amenities as string[] | null) ?? []), cover: first ? publicUrl(first.storage_path) : null, ...st }];
  }).sort((a, b) => rank[a.tone] - rank[b.tone] || Number(b.clickable) - Number(a.clickable));
}

export const HOME_TAG = 'home';

/**
 * Kết nối chỉ dùng cho trang chủ: cho phép Next.js lưu kết quả 60 giây (gắn nhãn "home") để trang
 * dựng sẵn, tải nhanh cho khách từ quảng cáo. Kết nối chung của dự án luôn "no-store" nên không dùng được ở đây.
 * Sửa trong trang quản lý → revalidateTag(HOME_TAG) làm mới ngay.
 */
export function homeReader(): SupabaseClient {
  return createClient(supabaseUrl(), requireEnv('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, next: { revalidate: 60, tags: [HOME_TAG] } }) },
  });
}

export async function getHomeData(): Promise<{ building: Building; photos: BuildingPhoto[]; rooms: HomeRoom[] }> {
  const db = homeReader();
  const [{ building, photos }, rooms] = await Promise.all([getBuilding(db), listHomeRooms(db)]);
  return { building, photos, rooms };
}

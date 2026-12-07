import 'server-only';
import { cache } from 'react';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { isSchemaMissing } from '@/lib/staff/scope';
import { homeRoomState } from './building-shared';

export interface Building {
  name: string;
  area_label: string | null;
  address: string | null;
  map_url: string | null;
  map_lat: number | null;
  map_lng: number | null;
  zalo_url: string | null;
  amenities: string[];
}
export interface BuildingPhoto { id: string; url: string; label: string | null; storage_path: string }
export interface HomeRoom { slug: string; name: string; cover: string | null; label: string; tone: 'ok' | 'wait'; clickable: boolean }

export const DEFAULT_BUILDING: Building = { name: 'Nhà 28', area_label: null, address: null, map_url: null, map_lat: null, map_lng: null, zalo_url: null, amenities: [] };
export const BUILDING_PREFIX = 'building';

const publicUrl = (path: string) => createSupabaseAdmin().storage.from('room-photos').getPublicUrl(path).data.publicUrl;

/** Thông tin tòa nhà + ảnh. Cơ sở dữ liệu chưa nâng cấp (chưa có bảng) thì trả giá trị mặc định. */
export const getBuilding = cache(async (): Promise<{ building: Building; photos: BuildingPhoto[]; ready: boolean }> => {
  const db = createSupabaseAdmin();
  const [b, p] = await Promise.all([
    db.from('building').select('name, area_label, address, map_url, map_lat, map_lng, zalo_url, amenities').eq('id', 1).maybeSingle(),
    db.from('building_photos').select('id, storage_path, label, sort').order('sort').order('created_at'),
  ]);
  if (isSchemaMissing(b.error) || isSchemaMissing(p.error)) return { building: DEFAULT_BUILDING, photos: [], ready: false };
  if (b.error) throw new Error(`Không đọc được thông tin tòa nhà: ${b.error.message}`);
  const photos = (p.data ?? []).map((x) => ({ id: x.id as string, storage_path: x.storage_path as string, label: (x.label as string | null) ?? null, url: publicUrl(x.storage_path as string) }));
  return { building: { ...DEFAULT_BUILDING, ...(b.data ?? {}), amenities: (b.data?.amenities as string[] | null) ?? [] }, photos, ready: true };
});

/** Phòng hiện ở trang chủ: đường dẫn đang bật và chưa cho thuê; phòng trống trước, rồi theo tên. */
export async function listHomeRooms(): Promise<HomeRoom[]> {
  const db = createSupabaseAdmin();
  const { data, error } = await db.from('rooms').select('slug, name, status, link_enabled, room_photos(storage_path, sort)').eq('link_enabled', true).neq('status', 'da_thue').order('name');
  if (error) throw new Error(`Không đọc được danh sách phòng: ${error.message}`);
  const rank = { ok: 0, wait: 1 } as const;
  return (data ?? []).flatMap((r) => {
    const st = homeRoomState(r.status as string);
    if (!st) return [];
    const first = ((r.room_photos ?? []) as { storage_path: string; sort: number }[]).sort((a, b) => a.sort - b.sort)[0];
    return [{ slug: r.slug as string, name: r.name as string, cover: first ? publicUrl(first.storage_path) : null, ...st }];
  }).sort((a, b) => rank[a.tone] - rank[b.tone] || Number(b.clickable) - Number(a.clickable));
}

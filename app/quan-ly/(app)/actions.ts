'use server';

import { randomBytes } from 'node:crypto';
import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireStaff } from '@/lib/auth/server';
import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { bookingErrorCode, bookingErrorMessage } from '@/lib/booking/errors';
import { parseVnDate } from '@/lib/booking/time';
import { vnDateTime } from '@/lib/staff/calendar';
import { dayKey } from '@/lib/booking/time';
import { allowed, isSchemaMissing } from '@/lib/staff/scope';
import type { Permission } from '@/lib/auth/permissions';
import { inBackground } from '@/lib/notify/background';
import { bookingEvent, emailCustomerNewMessage, notifyAffected } from '@/lib/notify/events';
import { tgCall, telegramEnabled } from '@/lib/notify/telegram';
import { coordsFromMapsUrl } from '@/lib/booking/links';
import { siteUrl } from '@/lib/env';
import { cleanAmenities, parseNearby, zaloLink } from '@/lib/building-shared';

const str = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
const UUID = /^[0-9a-f-]{36}$/;

/** Quay lại trang cũ kèm thông báo ngắn (?ok=… hoặc ?loi=MÃ). */
function back(path: string, q: { ok?: string; loi?: string }): never {
  const u = new URL(path, 'http://x');
  u.searchParams.delete('ok'); u.searchParams.delete('loi');
  if (q.ok) u.searchParams.set('ok', q.ok);
  if (q.loi) u.searchParams.set('loi', q.loi);
  redirect(u.pathname + u.search);
}

const errCode = (e: { code?: string; message?: string } | null) => {
  if (isSchemaMissing(e)) return 'UPGRADE_REQUIRED';
  const c = bookingErrorCode(e?.message);
  if (c === 'UNKNOWN') console.error('[quản lý] lỗi không xác định', e); // xem trong Vercel → Logs
  return c;
};
const ret = (f: FormData, fallback: string) => { const r = str(f, 'back'); return r.startsWith('/quan-ly') ? r : fallback; };

async function bookingRoom(id: string): Promise<string | null> {
  if (!UUID.test(id)) return null;
  const { data } = await createSupabaseAdmin().from('bookings').select('room_id').eq('id', id).maybeSingle();
  return (data?.room_id as string) ?? null;
}

async function gate(perm: Permission, roomId?: string | null) {
  const ctx = await requireStaff();
  if (roomId === null || !allowed(ctx, perm, roomId)) return { ctx, ok: false as const };
  return { ctx, ok: true as const };
}

// ------------------------------------------------------------------ lịch hẹn
export async function recordCall(f: FormData) {
  const id = str(f, 'booking_id'); const path = ret(f, `/quan-ly/lich-hen/${id}`);
  const { ctx, ok } = await gate('view', await bookingRoom(id));
  if (!ok) back(path, { loi: 'FORBIDDEN' });
  const result = str(f, 'result');
  const { error } = await createSupabaseAdmin().rpc('staff_record_call', { p_booking: id, p_staff: ctx.staff.id, p_result: result });
  if (error) back(path, { loi: errCode(error) });
  if (result === 'cancel') inBackground('báo huỷ', () => bookingEvent(id, 'cancelled_by_staff'));
  revalidatePath('/quan-ly', 'layout');
  back(path, { ok: result === 'no_answer' ? 'Đã ghi: không nghe máy' : result === 'cancel' ? 'Đã huỷ lịch theo yêu cầu khách' : 'Đã ghi kết quả cuộc gọi' });
}

export async function recordViewing(f: FormData) {
  const id = str(f, 'booking_id'); const path = ret(f, `/quan-ly/lich-hen/${id}`);
  const { ctx, ok } = await gate('view', await bookingRoom(id));
  if (!ok) back(path, { loi: 'FORBIDDEN' });
  const { error } = await createSupabaseAdmin().rpc('staff_record_viewing', { p_booking: id, p_staff: ctx.staff.id, p_result: str(f, 'result'), p_note: str(f, 'note').slice(0, 500) });
  if (error) back(path, { loi: errCode(error) });
  revalidatePath('/quan-ly', 'layout');
  back(path, { ok: 'Đã ghi kết quả buổi xem' });
}

export async function staffCancel(f: FormData) {
  const id = str(f, 'booking_id'); const path = ret(f, `/quan-ly/lich-hen/${id}`);
  const { ctx, ok } = await gate('manage_bookings', await bookingRoom(id));
  if (!ok) back(path, { loi: 'FORBIDDEN' });
  const { error } = await createSupabaseAdmin().rpc('staff_cancel_booking', { p_booking: id, p_staff: ctx.staff.id, p_reason: str(f, 'reason').slice(0, 300) });
  if (error) back(path, { loi: errCode(error) });
  inBackground('báo huỷ', () => bookingEvent(id, 'cancelled_by_staff'));
  revalidatePath('/quan-ly', 'layout');
  back(path, { ok: 'Đã huỷ lịch và báo khách qua email' });
}

export async function markFollowup(f: FormData) {
  const id = str(f, 'booking_id'); const path = ret(f, `/quan-ly/lich-hen/${id}`);
  const { ctx, ok } = await gate('view', await bookingRoom(id));
  if (!ok) back(path, { loi: 'FORBIDDEN' });
  const { error } = await createSupabaseAdmin().rpc('staff_mark_followup', { p_booking: id, p_staff: ctx.staff.id });
  if (error) back(path, { loi: errCode(error) });
  revalidatePath('/quan-ly', 'layout');
  back(path, { ok: 'Đã ghi nhận: đã báo khách' });
}

export async function approveBooking(f: FormData) {
  const id = str(f, 'booking_id'); const path = ret(f, `/quan-ly/lich-hen/${id}`);
  const { ctx, ok } = await gate('approve_no_show', await bookingRoom(id));
  if (!ok) back(path, { loi: 'FORBIDDEN' });
  const { error } = await createSupabaseAdmin().rpc('staff_approve_booking', { p_booking: id, p_staff: ctx.staff.id });
  if (error) back(path, { loi: errCode(error) });
  inBackground('báo duyệt', () => bookingEvent(id, 'approved'));
  revalidatePath('/quan-ly', 'layout');
  back(path, { ok: 'Đã xác nhận lịch' });
}

export async function createBookingForCustomer(f: FormData) {
  const slotId = str(f, 'slot_id'); const path = ret(f, '/quan-ly/dat-giup');
  if (!UUID.test(slotId)) back(path, { loi: 'SLOT_NOT_FOUND' });
  const { data: slot } = await createSupabaseAdmin().from('availability_slots').select('room_id').eq('id', slotId).maybeSingle();
  const { ctx, ok } = await gate('manage_bookings', (slot?.room_id as string) ?? null);
  if (!ok) back(path, { loi: 'FORBIDDEN' });
  const phone = str(f, 'phone').replace(/[\s.-]/g, '');
  const { data, error } = await createSupabaseAdmin().rpc('staff_create_booking', {
    p_staff: ctx.staff.id, p_slot: slotId, p_full_name: str(f, 'full_name'), p_phone: phone, p_note: str(f, 'note').slice(0, 500),
  });
  if (error) back(path, { loi: errCode(error) });
  inBackground('báo đặt giúp', () => bookingEvent(data as string, 'booked_by_staff'));
  revalidatePath('/quan-ly', 'layout');
  back(`/quan-ly/lich-hen/${data}`, { ok: 'Đã đặt lịch giúp khách' });
}

// ------------------------------------------------------------------ phòng
export type StatusFormState = { error?: string; field?: 'held_until' };

export async function setRoomStatus(_prev: StatusFormState, f: FormData): Promise<StatusFormState> {
  const roomId = str(f, 'room_id'); const path = `/quan-ly/phong/${roomId}`;
  const { ctx, ok } = await gate('mark_rented', UUID.test(roomId) ? roomId : null);
  if (!ok) return { error: bookingErrorMessage('FORBIDDEN') };
  const status = str(f, 'status');
  let held: string | null = null;
  if (status === 'dang_giu') {
    const raw = str(f, 'held_until');
    if (!raw) return { error: 'Vui lòng nhập ngày giữ phòng đến (dd/mm/yyyy).', field: 'held_until' };
    held = parseVnDate(raw);
    if (!held) return { error: bookingErrorMessage('HELD_UNTIL_INVALID'), field: 'held_until' };
  }
  const { data, error } = await createSupabaseAdmin().rpc('staff_set_room_status', { p_room: roomId, p_staff: ctx.staff.id, p_status: status, p_held_until: held });
  if (error) { const c = errCode(error); return { error: bookingErrorMessage(c), field: c.startsWith('HELD_UNTIL') ? 'held_until' : undefined }; }
  const changed = (data ?? []) as { id: string; status: string }[];
  const cancelled = changed.filter((b) => b.status === 'cancelled');
  const held_ = changed.filter((b) => b.status === 'room_held');
  const restored = changed.filter((b) => b.status === 'confirmed');
  for (const b of cancelled) inBackground('báo huỷ do đổi trạng thái phòng', () => bookingEvent(b.id, 'cancelled_by_staff'));
  for (const b of held_) inBackground('báo tạm hoãn', () => bookingEvent(b.id, 'held'));
  for (const b of restored) inBackground('báo khôi phục', () => bookingEvent(b.id, 'restored'));
  revalidatePath('/', 'layout');
  const affected = [...cancelled, ...held_];
  if (affected.length) inBackground('báo quản lý danh sách khách cần báo', () => notifyAffected(roomId, affected.map((b) => b.id), status));
  const parts = [cancelled.length && `${cancelled.length} lịch đã huỷ`, held_.length && `${held_.length} lịch tạm hoãn`, restored.length && `${restored.length} lịch được khôi phục (đã email khách)`].filter(Boolean);
  back(path, { ok: `Đã cập nhật trạng thái phòng.${parts.length ? ` ${parts.join(', ')}.` : ''}${affected.length ? ' Xem danh sách “Khách cần báo” bên dưới để gọi cho khách.' : ''}` });
}

export async function toggleLink(f: FormData) {
  const roomId = str(f, 'room_id'); const path = ret(f, `/quan-ly/phong/${roomId}`);
  const { ctx, ok } = await gate('mark_rented', UUID.test(roomId) ? roomId : null);
  if (!ok) back(path, { loi: 'FORBIDDEN' });
  const on = str(f, 'on') === '1';
  const db = createSupabaseAdmin();
  await db.from('rooms').update({ link_enabled: on }).eq('id', roomId);
  await db.from('audit_log').insert({ actor_staff_id: ctx.staff.id, action: on ? 'room_link_on' : 'room_link_off', entity: 'room', entity_id: roomId });
  revalidatePath('/quan-ly', 'layout');
  back(path, { ok: on ? 'Đã bật đường dẫn đặt lịch' : 'Đã tắt đường dẫn đặt lịch' });
}

const intOrNull = (s: string) => { const n = Number(s.replace(/[.\s,đ]/g, '')); return s && Number.isFinite(n) && n >= 0 ? Math.round(n) : null; };
const numOrNull = (s: string) => { const n = Number(s.replace(',', '.')); return s && Number.isFinite(n) && n >= 0 ? n : null; };

function roomFields(f: FormData) {
  return {
    name: str(f, 'name').slice(0, 80),
    address: str(f, 'address').slice(0, 200) || null,
    map_url: str(f, 'map_url').slice(0, 1000) || null,
    area_m2: numOrNull(str(f, 'area_m2')),
    price_vnd: intOrNull(str(f, 'price_vnd')),
    deposit_months: numOrNull(str(f, 'deposit_months')),
    electricity_vnd_kwh: intOrNull(str(f, 'electricity_vnd_kwh')),
    water_vnd_person: intOrNull(str(f, 'water_vnd_person')),
    service_fee_vnd: intOrNull(str(f, 'service_fee_vnd')),
    internet_vnd: intOrNull(str(f, 'internet_vnd')),
    parking_vnd: intOrNull(str(f, 'parking_vnd')),
    amenities: str(f, 'amenities').split(/[\n,]/).map((s) => s.trim()).filter(Boolean).slice(0, 20),
    description: str(f, 'description').slice(0, 2000) || null,
  };
}

export type RoomFormState = { error?: string; createdId?: string };

const MAPS_HOST = /^(?:www\.)?(?:google\.[a-z.]+|maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl)$/;

/** Link Google Maps → toạ độ (link rút gọn maps.app.goo.gl được mở ra để lấy link đầy đủ). */
async function resolveMap(url: string | null): Promise<{ map_url: string | null; map_lat: number | null; map_lng: number | null } | { error: string }> {
  if (!url) return { map_url: null, map_lat: null, map_lng: null };
  let u: URL;
  try { u = new URL(url); } catch { return { error: 'Link Google Maps chưa đúng. Trên Google Maps bấm Chia sẻ → Sao chép đường liên kết.' }; }
  if (u.protocol !== 'https:' || !MAPS_HOST.test(u.hostname)) return { error: 'Link phải là đường liên kết của Google Maps (maps.app.goo.gl hoặc google.com/maps).' };
  let full = u.toString();
  for (let i = 0; i < 4 && !coordsFromMapsUrl(full); i++) {
    try {
      const res = await fetch(full, { redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(5000) });
      const loc = res.headers.get('location');
      if (!loc) break;
      full = new URL(loc, full).toString();
    } catch { break; }
  }
  const c = coordsFromMapsUrl(full);
  return { map_url: u.toString(), map_lat: c?.lat ?? null, map_lng: c?.lng ?? null };
}

/** Kiểm tra số liệu phòng trước khi lưu; trả câu báo lỗi chỉ rõ ô nào sai. */
function validateRoom(v: ReturnType<typeof roomFields>, f: FormData): string | null {
  if (!v.name) return 'Vui lòng nhập tên phòng.';
  const raw = (k: string) => str(f, k);
  const bad = (k: string, val: unknown) => raw(k) !== '' && val === null;
  if (bad('price_vnd', v.price_vnd)) return 'Giá thuê chỉ nhập số, ví dụ 3500000.';
  if (bad('deposit_months', v.deposit_months) || (v.deposit_months !== null && v.deposit_months > 12))
    return 'Ô “Đặt cọc” nhập SỐ THÁNG (ví dụ 1 hoặc 2), không phải số tiền.';
  if (bad('area_m2', v.area_m2) || (v.area_m2 !== null && v.area_m2 > 9999)) return 'Diện tích nhập số m², ví dụ 25.';
  for (const [k, label] of [['electricity_vnd_kwh', 'Điện'], ['water_vnd_person', 'Nước'], ['service_fee_vnd', 'Phí dịch vụ'], ['internet_vnd', 'Internet'], ['parking_vnd', 'Gửi xe']] as const) {
    if (bad(k, v[k])) return `${label} chỉ nhập số tiền, ví dụ 100000.`;
  }
  if ([v.price_vnd, v.electricity_vnd_kwh, v.water_vnd_person, v.service_fee_vnd, v.internet_vnd, v.parking_vnd].some((n) => n !== null && n > 2_000_000_000))
    return 'Số tiền quá lớn, kiểm tra lại (có thể thừa số 0).';
  return null;
}

function dbMessage(e: { code?: string; message?: string }): string {
  if (e.code === '22003') return 'Có ô nhập số quá lớn. Kiểm tra lại ô “Đặt cọc” (nhập số tháng) và diện tích.';
  if (e.code === '23505') return 'Mã đường dẫn này đã có phòng khác dùng, hãy đổi mã khác.';
  if (e.code === '23514') return 'Mã đường dẫn chỉ gồm chữ thường không dấu, số và dấu gạch ngang (2–40 ký tự).';
  if (isSchemaMissing(e)) return 'Cơ sở dữ liệu chưa được nâng cấp.';
  console.error('[phòng] lỗi lưu', e);
  return `Không lưu được: ${e.message ?? 'lỗi không rõ'}`;
}

export async function updateRoom(_prev: RoomFormState, f: FormData): Promise<RoomFormState> {
  const roomId = str(f, 'room_id'); const path = `/quan-ly/phong/${roomId}`;
  const { ctx, ok } = await gate('admin');
  if (!ok || !UUID.test(roomId)) return { error: 'Bạn không có quyền sửa phòng.' };
  const base = roomFields(f);
  const invalid = validateRoom(base, f);
  if (invalid) return { error: invalid };
  const map = await resolveMap(base.map_url);
  if ('error' in map) return { error: map.error };
  const v = { ...base, ...map };
  const db = createSupabaseAdmin();
  const { error } = await db.from('rooms').update(v).eq('id', roomId);
  if (error) return { error: dbMessage(error) };
  await db.from('audit_log').insert({ actor_staff_id: ctx.staff.id, action: 'room_update', entity: 'room', entity_id: roomId, detail: { price_vnd: v.price_vnd } });
  revalidatePath('/', 'layout');
  back(path, { ok: 'Đã lưu thông tin phòng' });
}

const slugify = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

export async function createRoom(_prev: RoomFormState, f: FormData): Promise<RoomFormState> {
  const { ctx, ok } = await gate('admin');
  if (!ok) return { error: 'Bạn không có quyền thêm phòng.' };
  const base = roomFields(f);
  const invalid = validateRoom(base, f);
  if (invalid) return { error: invalid };
  const map = await resolveMap(base.map_url);
  if ('error' in map) return { error: map.error };
  const v = { ...base, ...map };
  let slug = slugify(str(f, 'slug') || v.name) || `phong-${Date.now().toString(36)}`;
  if (slug.length < 2) slug = `phong-${slug}`;
  const db = createSupabaseAdmin();
  const { data: dup } = await db.from('rooms').select('id').eq('slug', slug).maybeSingle();
  if (dup) slug = `${slug.slice(0, 34)}-${randomBytes(2).toString('hex')}`;
  const { data, error } = await db.from('rooms').insert({ ...v, slug }).select('id').single();
  if (error) return { error: dbMessage(error) };
  await db.from('audit_log').insert({ actor_staff_id: ctx.staff.id, action: 'room_create', entity: 'room', entity_id: data.id, detail: { slug } });
  revalidatePath('/quan-ly', 'layout');
  // Có ảnh chờ tải: trả mã phòng để trình duyệt tải ảnh thẳng lên kho ảnh rồi mới chuyển trang.
  if (str(f, 'defer_redirect') === '1') return { createdId: data.id as string };
  back(`/quan-ly/phong/${data.id}`, { ok: 'Đã tạo phòng. Thêm lịch rảnh để khách đặt được.' });
}

// ------------------------------------------------------------------ ảnh phòng
// Ảnh tải THẲNG từ trình duyệt lên Supabase Storage bằng đường dẫn ký sẵn (không qua máy chủ Vercel,
// vốn giới hạn 4,5 MB mỗi yêu cầu). Trình duyệt đã thu nhỏ ảnh trước khi tải.
const PHOTO_TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const PHOTO_MAX_BYTES = 10 * 1024 * 1024;
const PHOTO_BUCKET = 'room-photos';

async function ensurePhotoBucket() {
  const db = createSupabaseAdmin();
  const opts = { public: true, fileSizeLimit: PHOTO_MAX_BYTES, allowedMimeTypes: Object.keys(PHOTO_TYPES) };
  const { data } = await db.storage.getBucket(PHOTO_BUCKET);
  if (!data) await db.storage.createBucket(PHOTO_BUCKET, opts);
  else if (data.file_size_limit !== PHOTO_MAX_BYTES || !data.public) await db.storage.updateBucket(PHOTO_BUCKET, opts);
}

export async function preparePhotoUploads(roomId: string, items: { type: string; size: number }[]): Promise<{ error?: string; uploads?: { path: string; token: string }[] }> {
  const { ok } = await gate('admin');
  if (!ok || !UUID.test(roomId)) return { error: bookingErrorMessage('FORBIDDEN') };
  if (!items.length || items.length > 12) return { error: 'Chọn từ 1 đến 12 ảnh mỗi lần.' };
  if (items.some((x) => !PHOTO_TYPES[x.type] || x.size > PHOTO_MAX_BYTES)) return { error: bookingErrorMessage('PHOTO_INVALID') };
  await ensurePhotoBucket();
  const bucket = createSupabaseAdmin().storage.from(PHOTO_BUCKET);
  const uploads: { path: string; token: string }[] = [];
  for (const x of items) {
    const path = `${roomId}/${Date.now()}-${randomBytes(4).toString('hex')}.${PHOTO_TYPES[x.type]}`;
    const { data, error } = await bucket.createSignedUploadUrl(path);
    if (error || !data) { console.error('[ảnh phòng] ký đường dẫn', error); return { error: 'Kho ảnh chưa sẵn sàng, thử lại sau.' }; }
    uploads.push({ path, token: data.token });
  }
  return { uploads };
}

/** Ghi nhận các ảnh vừa tải xong (chỉ nhận đường dẫn thuộc đúng phòng và có thật trong kho ảnh). */
export async function registerPhotos(roomId: string, paths: string[]): Promise<{ error?: string; count?: number }> {
  const { ctx, ok } = await gate('admin');
  if (!ok || !UUID.test(roomId)) return { error: bookingErrorMessage('FORBIDDEN') };
  const want = paths.filter((p) => new RegExp(`^${roomId}/[0-9]+-[0-9a-f]{8}\\.(jpg|png|webp)$`).test(p));
  if (!want.length) return { count: 0 };
  const db = createSupabaseAdmin();
  const { data: listed } = await db.storage.from(PHOTO_BUCKET).list(roomId, { limit: 1000 });
  const present = new Set((listed ?? []).map((o) => `${roomId}/${o.name}`));
  const real = want.filter((p) => present.has(p));
  const { data: last } = await db.from('room_photos').select('sort').eq('room_id', roomId).order('sort', { ascending: false }).limit(1).maybeSingle();
  let sort = (last?.sort as number | undefined) ?? 0;
  if (real.length) await db.from('room_photos').insert(real.map((storage_path) => ({ room_id: roomId, storage_path, sort: ++sort })));
  await db.from('audit_log').insert({ actor_staff_id: ctx.staff.id, action: 'room_photos_add', entity: 'room', entity_id: roomId, detail: { count: real.length } });
  revalidatePath('/', 'layout');
  return { count: real.length };
}

/** Lưu thứ tự ảnh (kéo thả / menu); ảnh đầu tiên là ảnh bìa. Trả kết quả để trang Quản lý ảnh không phải tải lại. */
export async function savePhotoOrder(roomId: string, ids: string[]): Promise<{ error?: string }> {
  const { ctx, ok } = await gate('admin');
  if (!ok || !UUID.test(roomId)) return { error: bookingErrorMessage('FORBIDDEN') };
  const { error } = await createSupabaseAdmin().rpc('staff_reorder_photos', { p_room: roomId, p_staff: ctx.staff.id, p_ids: ids.filter((x) => UUID.test(x)) });
  if (error) return { error: bookingErrorMessage(errCode(error)) };
  revalidatePath('/', 'layout');
  return {};
}

export async function removePhoto(roomId: string, photoId: string): Promise<{ error?: string }> {
  const { ctx, ok } = await gate('admin');
  if (!ok || !UUID.test(roomId) || !UUID.test(photoId)) return { error: bookingErrorMessage('FORBIDDEN') };
  const db = createSupabaseAdmin();
  const { data } = await db.from('room_photos').delete().eq('id', photoId).eq('room_id', roomId).select('storage_path').maybeSingle();
  if (data?.storage_path) await db.storage.from('room-photos').remove([data.storage_path as string]);
  await db.from('audit_log').insert({ actor_staff_id: ctx.staff.id, action: 'room_photo_delete', entity: 'room', entity_id: roomId });
  revalidatePath('/', 'layout');
  return {};
}

// ------------------------------------------------------------------ tòa nhà (trang chủ)
// Ảnh tòa nhà nằm chung kho "room-photos", trong thư mục building/. Ảnh đầu tiên là ảnh bìa trang chủ.
const BUILDING_DIR = 'building';
const BUILDING_PATH = /^building\/[0-9]+-[0-9a-f]{8}\.(jpg|png|webp)$/;
const homeChanged = () => { revalidateTag('home'); revalidatePath('/'); revalidatePath('/quan-ly/quan-tri/toa-nha', 'layout'); };

export async function saveBuilding(f: FormData) {
  const path = '/quan-ly/quan-tri/toa-nha';
  const { ctx, ok } = await gate('admin');
  if (!ok) back(path, { loi: 'FORBIDDEN' });
  const name = str(f, 'name').slice(0, 40) || 'Nhà 28';
  const zaloRaw = str(f, 'zalo');
  const zalo = zaloLink(zaloRaw);
  if (zaloRaw && !zalo) back(path, { loi: 'ZALO_INVALID' });
  const map = await resolveMap(str(f, 'map_url').slice(0, 1000) || null);
  if ('error' in map) back(path, { loi: 'MAP_URL_INVALID' });
  let coords = map.map_lat != null && map.map_lng != null ? { lat: map.map_lat, lng: map.map_lng } : null;
  // Link không đọc được toạ độ thì dùng vĩ độ, kinh độ nhập tay.
  const latS = str(f, 'map_lat').replace(',', '.'), lngS = str(f, 'map_lng').replace(',', '.');
  const lat = Number(latS), lng = Number(lngS);
  if (!coords && latS && lngS && Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) coords = { lat, lng };
  const mapUrl = map.map_url;
  const db = createSupabaseAdmin();
  const row = {
    id: 1, name, area_label: str(f, 'area_label').slice(0, 80) || null, address: str(f, 'address').slice(0, 160) || null,
    map_url: mapUrl || null, map_lat: coords?.lat ?? null, map_lng: coords?.lng ?? null, zalo_url: zalo,
    amenities: cleanAmenities(f.getAll('amenities').map(String)), updated_at: new Date().toISOString(),
  };
  const about = { description: str(f, 'description').slice(0, 600) || null, nearby: parseNearby(str(f, 'nearby')) };
  let { error } = await db.from('building').upsert({ ...row, ...about });
  if (isSchemaMissing(error)) ({ error } = await db.from('building').upsert(row)); // chưa chạy migration 12
  if (error) back(path, { loi: errCode(error) });
  await db.from('audit_log').insert({ actor_staff_id: ctx.staff.id, action: 'building_update', entity: 'building', entity_id: null, detail: { name } });
  homeChanged();
  back(path, { ok: mapUrl && !coords ? 'Đã lưu. Chưa đọc được toạ độ từ link Maps: nhập vĩ độ/kinh độ để hiện bản đồ.' : 'Đã lưu thông tin tòa nhà' });
}

export async function prepareBuildingUploads(_owner: string, items: { type: string; size: number }[]): Promise<{ error?: string; uploads?: { path: string; token: string }[] }> {
  const { ok } = await gate('admin');
  if (!ok) return { error: bookingErrorMessage('FORBIDDEN') };
  if (!items.length || items.length > 12) return { error: 'Chọn từ 1 đến 12 ảnh mỗi lần.' };
  if (items.some((x) => !PHOTO_TYPES[x.type] || x.size > PHOTO_MAX_BYTES)) return { error: bookingErrorMessage('PHOTO_INVALID') };
  await ensurePhotoBucket();
  const bucket = createSupabaseAdmin().storage.from(PHOTO_BUCKET);
  const uploads: { path: string; token: string }[] = [];
  for (const x of items) {
    const path = `${BUILDING_DIR}/${Date.now()}-${randomBytes(4).toString('hex')}.${PHOTO_TYPES[x.type]}`;
    const { data, error } = await bucket.createSignedUploadUrl(path);
    if (error || !data) { console.error('[ảnh tòa nhà] ký đường dẫn', error); return { error: 'Kho ảnh chưa sẵn sàng, thử lại sau.' }; }
    uploads.push({ path, token: data.token });
  }
  return { uploads };
}

export async function registerBuildingPhotos(_owner: string, paths: string[]): Promise<{ error?: string; count?: number }> {
  const { ctx, ok } = await gate('admin');
  if (!ok) return { error: bookingErrorMessage('FORBIDDEN') };
  const want = paths.filter((p) => BUILDING_PATH.test(p));
  if (!want.length) return { count: 0 };
  const db = createSupabaseAdmin();
  const { data: listed } = await db.storage.from(PHOTO_BUCKET).list(BUILDING_DIR, { limit: 1000 });
  const present = new Set((listed ?? []).map((o) => `${BUILDING_DIR}/${o.name}`));
  const real = want.filter((p) => present.has(p));
  const { data: last, error: e1 } = await db.from('building_photos').select('sort').order('sort', { ascending: false }).limit(1).maybeSingle();
  if (e1) return { error: bookingErrorMessage(errCode(e1)) };
  let sort = (last?.sort as number | undefined) ?? 0;
  if (real.length) {
    const { error } = await db.from('building_photos').insert(real.map((storage_path) => ({ storage_path, sort: ++sort })));
    if (error) return { error: bookingErrorMessage(errCode(error)) };
  }
  await db.from('audit_log').insert({ actor_staff_id: ctx.staff.id, action: 'building_photos_add', entity: 'building', entity_id: null, detail: { count: real.length } });
  homeChanged();
  return { count: real.length };
}

export async function reorderBuildingPhotos(_owner: string, ids: string[]): Promise<{ error?: string }> {
  const { ok } = await gate('admin');
  if (!ok) return { error: bookingErrorMessage('FORBIDDEN') };
  const db = createSupabaseAdmin();
  const list = ids.filter((x) => UUID.test(x)).slice(0, 200);
  const results = await Promise.all(list.map((id, i) => db.from('building_photos').update({ sort: i + 1 }).eq('id', id)));
  const bad = results.find((r) => r.error);
  if (bad?.error) return { error: bookingErrorMessage(errCode(bad.error)) };
  homeChanged();
  return {};
}

export async function renameBuildingPhoto(_owner: string, photoId: string, label: string): Promise<{ error?: string }> {
  const { ok } = await gate('admin');
  if (!ok || !UUID.test(photoId)) return { error: bookingErrorMessage('FORBIDDEN') };
  const { error } = await createSupabaseAdmin().from('building_photos').update({ label: label.trim().slice(0, 40) || null }).eq('id', photoId);
  if (error) return { error: bookingErrorMessage(errCode(error)) };
  homeChanged();
  return {};
}

export async function removeBuildingPhoto(_owner: string, photoId: string): Promise<{ error?: string }> {
  const { ctx, ok } = await gate('admin');
  if (!ok || !UUID.test(photoId)) return { error: bookingErrorMessage('FORBIDDEN') };
  const db = createSupabaseAdmin();
  const { data } = await db.from('building_photos').delete().eq('id', photoId).select('storage_path').maybeSingle();
  if (data?.storage_path) await db.storage.from(PHOTO_BUCKET).remove([data.storage_path as string]);
  await db.from('audit_log').insert({ actor_staff_id: ctx.staff.id, action: 'building_photo_delete', entity: 'building', entity_id: null });
  homeChanged();
  return {};
}

// ------------------------------------------------------------------ lịch rảnh
export async function addSlots(f: FormData) {
  const roomId = str(f, 'room_id'); const path = ret(f, `/quan-ly/phong/${roomId}/lich-ranh`);
  const { ctx, ok } = await gate('edit_availability', UUID.test(roomId) ? roomId : null);
  if (!ok) back(path, { loi: 'FORBIDDEN' });
  const days = f.getAll('days').map(String);
  const times = f.getAll('times').map(String);
  const custom = str(f, 'custom_time');
  if (/^\d{2}:\d{2}$/.test(custom)) times.push(custom);
  // Giờ cho phép đặt 09:00–20:00 (buổi xem 60 phút nên giờ bắt đầu muộn nhất 19:00).
  const okTimes = times.filter((t) => /^\d{2}:\d{2}$/.test(t) && t >= '09:00' && t <= '19:00');
  if (times.length && !okTimes.length && !f.getAll('slot').length) back(path, { loi: 'SLOT_TIME_RANGE' });
  times.splice(0, times.length, ...okTimes);
  // Cách mới: từng cặp "ngày|giờ" chọn riêng cho mỗi ngày.
  const pairs = f.getAll('slot').map(String).map((v) => v.split('|')).filter(([d, t]) => /^\d{4}-\d{2}-\d{2}$/.test(d ?? '') && /^\d{2}:\d{2}$/.test(t ?? ''));
  if (pairs.some(([, t]) => t < '09:00' || t > '19:00')) back(path, { loi: 'SLOT_TIME_RANGE' });
  const starts = [...days.flatMap((d) => times.map((t) => vnDateTime(d, t))), ...pairs.map(([d, t]) => vnDateTime(d, t))]
    .filter((x): x is Date => !!x).map((d) => d.toISOString());
  if (!starts.length) back(path, { loi: 'BAD_INPUT' });
  const { data, error } = await createSupabaseAdmin().rpc('staff_add_slots', { p_room: roomId, p_staff: ctx.staff.id, p_starts: starts.slice(0, 800) });
  if (error) back(path, { loi: errCode(error) });
  revalidatePath('/quan-ly', 'layout');
  back(path, { ok: `Đã thêm ${data ?? 0} khung giờ` });
}

/**
 * Mở lịch rảnh cho NHIỀU phòng một lúc (trang Lịch rảnh tuần tới):
 * - mode "copy": chép giờ đã mở của 7 ngày tới (hôm nay → +6) sang đúng thứ đó tuần sau;
 * - mode "template": các thứ đã chọn × các giờ đã chọn, trong 7 hoặc 14 ngày tới (từ ngày mai).
 * Giờ đã có thì bỏ qua; chỉ làm trên phòng người này được sửa lịch rảnh.
 */
export async function addSlotsBulk(f: FormData) {
  const path = '/quan-ly/lich/mo-lich';
  const { ctx } = await gate('view');
  const rooms = f.getAll('rooms').map(String).filter((r) => UUID.test(r) && allowed(ctx, 'edit_availability', r));
  if (!rooms.length) back(path, { loi: 'NO_ROOM_SELECTED' });
  const db = createSupabaseAdmin();
  const now = new Date();
  const todayKey = dayKey(now);
  const plusDays = (key: string, n: number) => { const d = new Date(`${key}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const perRoom = new Map<string, string[]>();
  if (str(f, 'mode') === 'copy') {
    const from = vnDateTime(todayKey, '00:00')!; const to = vnDateTime(plusDays(todayKey, 7), '00:00')!;
    const { data } = await db.from('availability_slots').select('room_id, starts_at').in('room_id', rooms).eq('active', true)
      .gte('starts_at', from.toISOString()).lt('starts_at', to.toISOString());
    for (const r of data ?? []) {
      const t = new Date(new Date(r.starts_at as string).getTime() + 7 * 86400_000).toISOString();
      perRoom.set(r.room_id as string, [...(perRoom.get(r.room_id as string) ?? []), t]);
    }
    if (!perRoom.size) back(path, { loi: 'NOTHING_TO_COPY' });
  } else {
    const weekdays = new Set(f.getAll('wd').map(Number).filter((n) => n >= 0 && n <= 6));
    const times = f.getAll('times').map(String).filter((t) => /^\d{2}:\d{2}$/.test(t) && t >= '09:00' && t <= '19:00');
    const span = str(f, 'span') === '14' ? 14 : 7;
    if (!weekdays.size || !times.length) back(path, { loi: 'PICK_DAYS_TIMES' });
    const starts: string[] = [];
    for (let i = 1; i <= span; i++) {
      const key = plusDays(todayKey, i);
      if (!weekdays.has(new Date(`${key}T00:00:00Z`).getUTCDay())) continue;
      for (const t of times) { const d = vnDateTime(key, t); if (d) starts.push(d.toISOString()); }
    }
    for (const r of rooms) perRoom.set(r, starts);
  }
  let added = 0;
  for (const [room, starts] of perRoom) {
    const { data, error } = await db.rpc('staff_add_slots', { p_room: room, p_staff: ctx.staff.id, p_starts: starts.slice(0, 800) });
    if (error) back(path, { loi: errCode(error) });
    added += Number(data ?? 0);
  }
  revalidatePath('/quan-ly', 'layout');
  back(path, { ok: added ? `Đã mở thêm ${added} khung giờ cho ${perRoom.size} phòng` : 'Các giờ này đã mở từ trước, không có giờ mới.' });
}

export async function removeSlot(f: FormData) {
  const roomId = str(f, 'room_id'); const path = ret(f, `/quan-ly/phong/${roomId}/lich-ranh`);
  const { ctx, ok } = await gate('edit_availability', UUID.test(roomId) ? roomId : null);
  if (!ok) back(path, { loi: 'FORBIDDEN' });
  const { error } = await createSupabaseAdmin().rpc('staff_remove_slot', { p_slot: str(f, 'slot_id'), p_staff: ctx.staff.id });
  if (error) back(path, { loi: errCode(error) });
  revalidatePath('/quan-ly', 'layout');
  back(path, { ok: 'Đã gỡ khung giờ' });
}

// ------------------------------------------------------------------ khách quan tâm
export async function addInterested(f: FormData) {
  const { ctx } = await gate('view');
  const roomId = str(f, 'room_id');
  if (roomId && !allowed(ctx, 'view', roomId)) back('/quan-ly/khach', { loi: 'FORBIDDEN' });
  const name = str(f, 'full_name'); const phone = str(f, 'phone').replace(/[\s.-]/g, '');
  if (!name && !phone) back('/quan-ly/khach', { loi: 'NAME_REQUIRED' });
  const reason = ['not_ready', 'no_room', 'considering'].includes(str(f, 'reason')) ? str(f, 'reason') : 'considering';
  const { error } = await createSupabaseAdmin().from('interested_customers').insert({
    full_name: name || null, phone: phone || null, need: str(f, 'need').slice(0, 500) || null, room_id: UUID.test(roomId) ? roomId : null,
    reason, last_contact_at: new Date().toISOString(), created_by: ctx.staff.id,
  });
  if (error) back('/quan-ly/khach', { loi: errCode(error) });
  revalidatePath('/quan-ly/khach');
  back('/quan-ly/khach', { ok: 'Đã thêm khách quan tâm' });
}

export async function updateInterested(f: FormData) {
  await gate('view');
  const id = str(f, 'id'); const op = str(f, 'op');
  if (!UUID.test(id)) back('/quan-ly/khach', { loi: 'BAD_INPUT' });
  const now = new Date().toISOString();
  const patch = op === 'contacted' ? { last_contact_at: now, note: str(f, 'note').slice(0, 500) || undefined }
    : op === 'close' ? { closed_at: now } : op === 'reopen' ? { closed_at: null } : null;
  if (!patch) back('/quan-ly/khach', { loi: 'BAD_INPUT' });
  const { error } = await createSupabaseAdmin().from('interested_customers').update(patch).eq('id', id);
  if (error) back('/quan-ly/khach', { loi: errCode(error) });
  revalidatePath('/quan-ly/khach');
  back(ret(f, '/quan-ly/khach'), { ok: op === 'contacted' ? 'Đã ghi lần liên hệ' : op === 'close' ? 'Đã đóng' : 'Đã mở lại' });
}

// ------------------------------------------------------------------ tin nhắn
export async function staffReply(f: FormData) {
  const customerId = str(f, 'customer_id'); const roomId = str(f, 'room_id') || null;
  const path = `/quan-ly/tin-nhan/${customerId}${roomId ? `?phong=${roomId}` : ''}`;
  const { ctx } = await gate('view');
  if (!UUID.test(customerId) || (roomId && (!UUID.test(roomId) || !allowed(ctx, 'view', roomId)))) back(path, { loi: 'FORBIDDEN' });
  const body = str(f, 'body').slice(0, 2000);
  if (!body) back(path, { loi: 'BAD_INPUT' });
  const db = createSupabaseAdmin();
  const { error } = await db.from('messages').insert({ customer_id: customerId, room_id: roomId, direction: 'staff', body, staff_id: ctx.staff.id });
  if (error) back(path, { loi: errCode(error) });
  let rq = db.from('messages').update({ read_at: new Date().toISOString() }).eq('customer_id', customerId).eq('direction', 'customer').is('read_at', null);
  rq = roomId ? rq.eq('room_id', roomId) : rq.is('room_id', null);
  await rq;
  inBackground('email tin nhắn', () => emailCustomerNewMessage(customerId, roomId, body));
  revalidatePath('/quan-ly/tin-nhan', 'layout');
  back(path, {});
}

// ------------------------------------------------------------------ quản trị (chỉ chủ nhà)
async function ownerOnly(path: string) {
  const { ctx, ok } = await gate('admin');
  if (!ok) back(path, { loi: 'FORBIDDEN' });
  return ctx;
}

export async function addStaff(f: FormData) {
  const ctx = await ownerOnly('/quan-ly/quan-tri');
  const email = str(f, 'email').toLowerCase().replace(/\s/g, '');
  if (!/^[^@]+@[^@]+\.[a-z]{2,}$/.test(email)) back('/quan-ly/quan-tri', { loi: 'BAD_INPUT' });
  const db = createSupabaseAdmin();
  const role = str(f, 'role') === 'owner' ? 'owner' : 'manager';
  const { data: existing } = await db.from('staff').select('role').eq('email', email).maybeSingle();
  if (existing?.role === 'owner' && role !== 'owner') back('/quan-ly/quan-tri', { loi: 'FORBIDDEN' }); // không hạ quyền chủ nhà bằng form thêm
  const { data, error } = await db.from('staff').upsert({
    email, full_name: str(f, 'full_name') || null, role, active: true,
    can_manage_bookings: f.get('can_manage_bookings') === 'on', can_edit_availability: f.get('can_edit_availability') === 'on', can_mark_rented: f.get('can_mark_rented') === 'on',
  }, { onConflict: 'email' }).select('id').single();
  if (error) back('/quan-ly/quan-tri', { loi: errCode(error) });
  const rooms = f.getAll('rooms').map(String).filter((r) => UUID.test(r));
  if (rooms.length) await db.from('staff_rooms').upsert(rooms.map((room_id) => ({ staff_id: data.id, room_id })));
  await db.from('audit_log').insert({ actor_staff_id: ctx.staff.id, action: 'staff_add', entity: 'staff', entity_id: data.id, detail: { email, role } });
  revalidatePath('/quan-ly/quan-tri', 'layout');
  back(`/quan-ly/quan-tri/nhan-su/${data.id}`, { ok: `Đã thêm ${role === 'owner' ? 'đồng chủ nhà (toàn quyền)' : 'quản lý'}. Người này đăng nhập bằng Gmail vừa nhập.` });
}

export async function updateStaff(f: FormData) {
  const id = str(f, 'staff_id'); const path = `/quan-ly/quan-tri/nhan-su/${id}`;
  const ctx = await ownerOnly(path);
  if (!UUID.test(id)) back('/quan-ly/quan-tri', { loi: 'BAD_INPUT' });
  const db = createSupabaseAdmin();
  const { data: target } = await db.from('staff').select('role').eq('id', id).maybeSingle();
  if (!target) back('/quan-ly/quan-tri', { loi: 'BAD_INPUT' });
  if (target.role === 'owner') {
    await db.from('staff').update({ full_name: str(f, 'full_name') || null }).eq('id', id);
    revalidatePath('/quan-ly', 'layout');
    back(path, { ok: 'Đã lưu' });
  }
  const perms = { can_manage_bookings: f.get('can_manage_bookings') === 'on', can_edit_availability: f.get('can_edit_availability') === 'on', can_mark_rented: f.get('can_mark_rented') === 'on' };
  await db.from('staff').update({ ...perms, full_name: str(f, 'full_name') || null }).eq('id', id);
  const rooms = f.getAll('rooms').map(String).filter((r) => UUID.test(r));
  await db.from('staff_rooms').delete().eq('staff_id', id);
  if (rooms.length) await db.from('staff_rooms').insert(rooms.map((room_id) => ({ staff_id: id, room_id })));
  await db.from('audit_log').insert({ actor_staff_id: ctx.staff.id, action: 'staff_update', entity: 'staff', entity_id: id, detail: { ...perms, rooms: rooms.length } });
  revalidatePath('/quan-ly', 'layout');
  back(path, { ok: 'Đã lưu quyền' });
}

export async function setStaffActive(f: FormData) {
  const id = str(f, 'staff_id'); const path = `/quan-ly/quan-tri/nhan-su/${id}`;
  const ctx = await ownerOnly(path);
  if (!UUID.test(id) || id === ctx.staff.id) back(path, { loi: 'FORBIDDEN' });
  const active = str(f, 'active') === '1';
  const db = createSupabaseAdmin();
  const { data: target } = await db.from('staff').select('role').eq('id', id).maybeSingle();
  if (!target) back(path, { loi: 'FORBIDDEN' });
  await db.from('staff').update({ active }).eq('id', id);
  if (!active) await db.from('staff_sessions').update({ revoked_at: new Date().toISOString() }).eq('staff_id', id).is('revoked_at', null);
  await db.from('audit_log').insert({ actor_staff_id: ctx.staff.id, action: active ? 'staff_reactivate' : 'staff_revoke', entity: 'staff', entity_id: id });
  revalidatePath('/quan-ly', 'layout');
  back(path, { ok: active ? 'Đã cấp lại quyền' : 'Đã thu hồi quyền và đăng xuất mọi thiết bị của người này' });
}

/** Đổi vai trò: Quản lý ⇄ Đồng chủ nhà (toàn quyền như chủ nhà). Không tự đổi vai trò của chính mình. */
export async function setStaffRole(f: FormData) {
  const id = str(f, 'staff_id'); const path = `/quan-ly/quan-tri/nhan-su/${id}`;
  const ctx = await ownerOnly(path);
  if (!UUID.test(id) || id === ctx.staff.id) back(path, { loi: 'FORBIDDEN' });
  const role = str(f, 'role') === 'owner' ? 'owner' : 'manager';
  const db = createSupabaseAdmin();
  await db.from('staff').update({ role }).eq('id', id);
  await db.from('audit_log').insert({ actor_staff_id: ctx.staff.id, action: 'staff_role', entity: 'staff', entity_id: id, detail: { role } });
  revalidatePath('/quan-ly', 'layout');
  back(path, { ok: role === 'owner' ? 'Đã chuyển thành đồng chủ nhà (toàn quyền)' : 'Đã chuyển về quản lý — chọn phòng và quyền bên dưới' });
}

export async function revokeMySessions() {
  const ctx = await requireStaff();
  const db = createSupabaseAdmin();
  await db.from('staff_sessions').update({ revoked_at: new Date().toISOString() }).eq('staff_id', ctx.staff.id).neq('id', ctx.sessionId).is('revoked_at', null);
  await db.from('audit_log').insert({ actor_staff_id: ctx.staff.id, action: 'staff_revoke_other_sessions', entity: 'staff', entity_id: ctx.staff.id });
  back('/quan-ly/tai-khoan', { ok: 'Đã đăng xuất các thiết bị khác' });
}

// ------------------------------------------------------------------ Telegram
/** Tạo mã kết nối (15 phút) và trả đường dẫn Telegram để trình duyệt mở ở tab mới. */
export async function createTelegramLink(): Promise<{ url?: string; error?: string }> {
  const ctx = await requireStaff();
  const bot = process.env.TELEGRAM_BOT_USERNAME?.replace(/^@/, '');
  if (!bot) return { error: bookingErrorMessage('TELEGRAM_NOT_CONFIGURED') };
  const code = randomBytes(9).toString('base64url');
  const { error } = await createSupabaseAdmin().from('staff').update({
    telegram_link_code: code, telegram_link_expires: new Date(Date.now() + 15 * 60_000).toISOString(),
  }).eq('id', ctx.staff.id);
  if (error) return { error: bookingErrorMessage(errCode(error)) };
  return { url: `https://t.me/${bot}?start=${code}` };
}

/** Trang Khác hỏi định kỳ xem đã bấm Start trong Telegram chưa. */
export async function telegramLinked(): Promise<boolean> {
  const ctx = await requireStaff();
  const { data } = await createSupabaseAdmin().from('staff').select('telegram_chat_id').eq('id', ctx.staff.id).maybeSingle();
  return !!data?.telegram_chat_id;
}

export async function unlinkTelegram() {
  const ctx = await requireStaff();
  await createSupabaseAdmin().from('staff').update({ telegram_chat_id: null, telegram_link_code: null }).eq('id', ctx.staff.id);
  back('/quan-ly/tai-khoan', { ok: 'Đã ngắt kết nối Telegram' });
}

export async function setupTelegramWebhook() {
  await ownerOnly('/quan-ly/quan-tri/cai-dat');
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!telegramEnabled() || !secret) back('/quan-ly/quan-tri/cai-dat', { loi: 'TELEGRAM_NOT_CONFIGURED' });
  try {
    await tgCall('setWebhook', { url: `${siteUrl()}/api/telegram/webhook`, secret_token: secret, allowed_updates: ['message'], drop_pending_updates: true });
  } catch (e) {
    console.error('[telegram] setWebhook', e);
    back('/quan-ly/quan-tri/cai-dat', { loi: 'TELEGRAM_FAILED' });
  }
  back('/quan-ly/quan-tri/cai-dat', { ok: 'Đã kết nối bot Telegram với website' });
}

// ------------------------------------------------------------------ nhân bản phòng
const ROOM_COPY_COLS = 'name, area_m2, price_vnd, deposit_months, electricity_vnd_kwh, water_vnd_person, service_fee_vnd, internet_vnd, parking_vnd, amenities, description, address, map_url, map_lat, map_lng';

/**
 * Tạo phòng mới giống hệt phòng gốc (cùng loại): chép thông tin, ảnh (chép file riêng để xoá ảnh
 * phòng này không mất ảnh phòng kia), người phụ trách và giờ rảnh sắp tới. Phòng mới ở trạng thái
 * "Còn trống", đường dẫn bật như phòng gốc.
 */
export async function duplicateRoom(f: FormData) {
  const srcId = str(f, 'room_id'); const path = `/quan-ly/phong/${srcId}`;
  const { ctx, ok } = await gate('admin');
  if (!ok || !UUID.test(srcId)) back(path, { loi: 'FORBIDDEN' });
  const name = str(f, 'name').slice(0, 80);
  if (!name) back(path, { loi: 'ROOM_NAME_REQUIRED' });
  const db = createSupabaseAdmin();
  const { data: src } = await db.from('rooms').select(`${ROOM_COPY_COLS}, link_enabled`).eq('id', srcId).maybeSingle();
  if (!src) back('/quan-ly/phong', { loi: 'FORBIDDEN' });
  const { data: sameName } = await db.from('rooms').select('id').ilike('name', name).maybeSingle();
  if (sameName) back(path, { loi: 'ROOM_NAME_TAKEN' });

  let slug = slugify(name) || `phong-${Date.now().toString(36)}`;
  if (slug.length < 2) slug = `phong-${slug}`;
  const { data: dup } = await db.from('rooms').select('id').eq('slug', slug).maybeSingle();
  if (dup) slug = `${slug.slice(0, 34)}-${randomBytes(2).toString('hex')}`;
  const { link_enabled, ...rest } = src as Record<string, unknown>;
  const { data: room, error } = await db.from('rooms').insert({ ...rest, name, slug, status: 'trong', link_enabled }).select('id').single();
  if (error || !room) { console.error('[nhân bản] tạo phòng', error); back(path, { loi: 'ROOM_COPY_FAILED' }); }
  const newId = room!.id as string;

  // Ảnh: chép từng file sang thư mục của phòng mới.
  const { data: photos } = await db.from('room_photos').select('storage_path, sort').eq('room_id', srcId).order('sort');
  const bucket = db.storage.from(PHOTO_BUCKET);
  const copied: { room_id: string; storage_path: string; sort: number }[] = [];
  for (const p of (photos ?? []) as { storage_path: string; sort: number }[]) {
    const ext = p.storage_path.split('.').pop() ?? 'jpg';
    const to = `${newId}/${Date.now()}-${randomBytes(4).toString('hex')}.${ext}`;
    const { error: e } = await bucket.copy(p.storage_path, to);
    if (e) console.error('[nhân bản] chép ảnh', p.storage_path, e); else copied.push({ room_id: newId, storage_path: to, sort: p.sort });
  }
  if (copied.length) await db.from('room_photos').insert(copied);

  // Người phụ trách và giờ rảnh sắp tới (chưa ai đặt thì vẫn là giờ rảnh của phòng mới).
  const { data: staff } = await db.from('staff_rooms').select('staff_id').eq('room_id', srcId);
  if (staff?.length) await db.from('staff_rooms').insert(staff.map((s) => ({ staff_id: s.staff_id, room_id: newId })));
  const { data: slots } = await db.from('availability_slots').select('starts_at, ends_at, guide_staff_id, active').eq('room_id', srcId).gt('starts_at', new Date().toISOString());
  if (slots?.length) await db.from('availability_slots').insert(slots.map((s) => ({ ...s, room_id: newId, created_by: ctx.staff.id })));

  await db.from('audit_log').insert({ actor_staff_id: ctx.staff.id, action: 'room_create', entity: 'room', entity_id: newId, detail: { slug, copied_from: srcId, photos: copied.length, slots: slots?.length ?? 0 } });
  revalidatePath('/quan-ly', 'layout');
  revalidateTag('home');
  back(`/quan-ly/phong/${newId}`, { ok: `Đã tạo ${name}: ${copied.length} ảnh, ${slots?.length ?? 0} giờ rảnh. Kiểm tra lại giá và mô tả nếu khác.` });
}

// ------------------------------------------------------------------ xoá phòng
/**
 * Xoá hẳn một phòng (chỉ chủ nhà, phải gõ đúng tên phòng). Không xoá khi còn lịch hẹn sắp tới.
 * Lịch hẹn cũ của phòng bị xoá theo; khách và tin nhắn vẫn giữ. Ảnh trong kho cũng được dọn.
 */
export async function deleteRoom(f: FormData) {
  const roomId = str(f, 'room_id'); const path = `/quan-ly/phong/${roomId}`;
  const { ctx, ok } = await gate('admin');
  if (!ok || !UUID.test(roomId)) back(path, { loi: 'FORBIDDEN' });
  const db = createSupabaseAdmin();
  const { data: room } = await db.from('rooms').select('name, slug').eq('id', roomId).maybeSingle();
  if (!room) back('/quan-ly/phong', { loi: 'FORBIDDEN' });
  if (str(f, 'confirm').toLowerCase() !== String(room!.name).trim().toLowerCase()) back(path, { loi: 'ROOM_DELETE_CONFIRM' });
  const { count: upcoming } = await db.from('bookings').select('id', { count: 'exact', head: true })
    .eq('room_id', roomId).in('status', ['holding', 'confirmed', 'room_held']).gt('ends_at', new Date().toISOString());
  if (upcoming) back(path, { loi: 'ROOM_HAS_UPCOMING' });

  const { data: photos } = await db.from('room_photos').select('storage_path').eq('room_id', roomId);
  // Lịch hẹn giữ khoá tới giờ rảnh (restrict) nên phải xoá lịch hẹn trước rồi mới xoá phòng.
  const { data: gone, error: e1 } = await db.from('bookings').delete().eq('room_id', roomId).select('id');
  if (e1) { console.error('[xoá phòng] lịch hẹn', e1); back(path, { loi: 'ROOM_DELETE_FAILED' }); }
  const { error: e2 } = await db.from('rooms').delete().eq('id', roomId);
  if (e2) { console.error('[xoá phòng]', e2); back(path, { loi: 'ROOM_DELETE_FAILED' }); }
  const paths = ((photos ?? []) as { storage_path: string }[]).map((p) => p.storage_path);
  if (paths.length) await db.storage.from(PHOTO_BUCKET).remove(paths);

  await db.from('audit_log').insert({ actor_staff_id: ctx.staff.id, action: 'room_delete', entity: 'room', entity_id: roomId, detail: { name: room!.name, slug: room!.slug, bookings: gone?.length ?? 0, photos: paths.length } });
  revalidatePath('/quan-ly', 'layout');
  revalidateTag('home');
  back('/quan-ly/phong', { ok: `Đã xoá ${room!.name}.` });
}

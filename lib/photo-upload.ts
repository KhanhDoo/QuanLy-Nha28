'use client';

import { createClient } from '@supabase/supabase-js';
import { normalizeSupabaseUrl } from '@/lib/env';

export const PHOTO_MAX_BYTES = 10 * 1024 * 1024; // ảnh gốc tối đa 10 MB
const MAX_EDGE = 2048; // cạnh dài sau khi thu nhỏ — đủ nét cho điện thoại và máy tính
const OK_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const photoProblem = (f: File) =>
  f.size > PHOTO_MAX_BYTES ? 'Quá 10 MB' : !OK_TYPES.includes(f.type) && !/\.(jpe?g|png|webp|heic|heif)$/i.test(f.name) ? 'Sai định dạng' : null;

/**
 * Thu nhỏ ảnh ngay trên máy (giữ đúng chiều xoay của ảnh chụp điện thoại) và chuyển sang JPEG.
 * Ảnh 8 MB thường còn khoảng 0,3–1 MB: tải nhanh hơn, trang phòng của khách cũng nhẹ hơn.
 */
export async function compressPhoto(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, MAX_EDGE / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * scale); const h = Math.round(bmp.height * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); // ảnh PNG trong suốt → nền trắng
    ctx.drawImage(bmp, 0, 0, w, h);
    bmp.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.85));
    if (blob && (blob.size < file.size || !OK_TYPES.includes(file.type))) return blob;
  } catch { /* trình duyệt không đọc được (ví dụ HEIC trên Chrome): dùng ảnh gốc nếu hợp lệ */ }
  if (!OK_TYPES.includes(file.type)) throw new Error(`Không đọc được ảnh “${file.name}”. Hãy chọn ảnh JPG/PNG.`);
  return file;
}

type Prepare = (roomId: string, items: { type: string; size: number }[]) => Promise<{ error?: string; uploads?: { path: string; token: string }[] }>;
type Register = (roomId: string, paths: string[]) => Promise<{ error?: string; count?: number }>;

/** Thu nhỏ → xin đường dẫn ký sẵn → tải thẳng lên Supabase Storage → ghi nhận vào phòng. */
export async function uploadRoomPhotos(roomId: string, files: File[], prepare: Prepare, register: Register, onProgress?: (done: number, total: number) => void): Promise<number> {
  const blobs: Blob[] = [];
  for (const f of files) blobs.push(await compressPhoto(f));
  const prep = await prepare(roomId, blobs.map((b) => ({ type: b.type || 'image/jpeg', size: b.size })));
  if (prep.error || !prep.uploads) throw new Error(prep.error ?? 'Không chuẩn bị được việc tải ảnh.');
  const supabase = createClient(normalizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL!), process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false } });
  const done: string[] = [];
  let i = 0;
  onProgress?.(0, blobs.length);
  await Promise.all(prep.uploads.map(async (u, k) => {
    const { error } = await supabase.storage.from('room-photos').uploadToSignedUrl(u.path, u.token, blobs[k], { contentType: blobs[k].type || 'image/jpeg', cacheControl: '31536000' });
    if (!error) done[k] = u.path; else console.error('tải ảnh', error);
    onProgress?.(++i, blobs.length);
  }));
  const reg = await register(roomId, done.filter(Boolean));
  if (reg.error) throw new Error(reg.error);
  return reg.count ?? 0;
}

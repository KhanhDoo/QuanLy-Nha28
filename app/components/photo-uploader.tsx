'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PhotoPicker } from './photo-picker';
import { photoProblem, uploadRoomPhotos } from '@/lib/photo-upload';
import { preparePhotoUploads, registerPhotos } from '@/app/quan-ly/(app)/actions';

/** Thêm ảnh vào phòng có sẵn (trang Sửa phòng). */
export function PhotoUploader({ roomId }: { roomId: string }) {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ready = files.length > 0 && files.every((f) => !photoProblem(f));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <PhotoPicker files={files} onChange={(f) => { setFiles(f); setError(null); }} disabled={!!busy} />
      {error && <p className="error" role="alert" style={{ margin: 0 }}>{error}</p>}
      <button type="button" className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }} disabled={!ready || !!busy}
        onClick={async () => {
          setError(null);
          try {
            const n = await uploadRoomPhotos(roomId, files, preparePhotoUploads, registerPhotos, (d, t) => setBusy(`Đang tải ${d}/${t}…`));
            setFiles([]);
            router.push(`/quan-ly/phong/${roomId}/sua?ok=${encodeURIComponent(n ? `Đã tải lên ${n} ảnh` : 'Chưa tải được ảnh nào')}`);
            router.refresh();
          } catch (e) { setError(e instanceof Error ? e.message : 'Không tải được ảnh.'); }
          finally { setBusy(null); }
        }}>
        {busy ? <><span className="spin" aria-hidden />{busy}</> : files.length ? `Tải ${files.length} ảnh lên` : 'Tải các ảnh đã chọn'}
      </button>
    </div>
  );
}

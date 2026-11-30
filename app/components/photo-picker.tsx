'use client';

import { useEffect, useState } from 'react';

/** Chọn ảnh kèm xem trước. Ảnh đầu tiên là ảnh bìa (đổi sau trong trang Sửa). */
export function PhotoPicker({ name = 'photos' }: { name?: string }) {
  const [previews, setPreviews] = useState<{ url: string; bad: boolean; name: string }[]>([]);
  useEffect(() => () => previews.forEach((p) => URL.revokeObjectURL(p.url)), [previews]);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <label className="btn btn-sm" style={{ alignSelf: 'flex-start', cursor: 'pointer' }}>
        + Chọn ảnh
        <input type="file" name={name} accept="image/jpeg,image/png,image/webp" multiple hidden
          onChange={(e) => setPreviews(Array.from(e.target.files ?? []).map((f) => ({ url: URL.createObjectURL(f), name: f.name, bad: f.size > 5 * 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp'].includes(f.type) })))} />
      </label>
      {previews.length > 0 && (
        <div className="photos">
          {previews.map((p, i) => (
            <figure key={p.url} style={p.bad ? { outline: '2px solid var(--danger)' } : undefined}>
              <img src={p.url} alt={p.name} />
              {i === 0 && <span className="chip" style={{ position: 'absolute', left: 4, top: 4, background: 'var(--ink)', color: 'var(--ink-inverse)' }}>Ảnh bìa</span>}
              {p.bad && <span className="chip bad" style={{ position: 'absolute', left: 4, bottom: 4 }}>Quá 5 MB / sai định dạng</span>}
            </figure>
          ))}
        </div>
      )}
      <span className="small muted">JPG, PNG hoặc WebP, tối đa 5 MB mỗi ảnh, 12 ảnh mỗi lần. Ảnh đầu tiên là ảnh bìa.</span>
    </div>
  );
}

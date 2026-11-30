'use client';

import { useEffect, useRef, useState } from 'react';
import { photoProblem } from '@/lib/photo-upload';

/** Chọn ảnh kèm xem trước (không gửi qua biểu mẫu; ảnh được tải thẳng lên kho ảnh). Ảnh đầu tiên là ảnh bìa. */
export function PhotoPicker({ files, onChange, disabled }: { files: File[]; onChange: (f: File[]) => void; disabled?: boolean }) {
  const [urls, setUrls] = useState<string[]>([]);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const u = files.map((f) => URL.createObjectURL(f));
    setUrls(u);
    return () => u.forEach((x) => URL.revokeObjectURL(x));
  }, [files]);
  const bad = files.filter((f) => photoProblem(f)).length;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div className="btn-row">
        <button type="button" className="btn btn-sm" disabled={disabled} onClick={() => input.current?.click()}>+ Chọn ảnh</button>
        {files.length > 0 && <button type="button" className="btn btn-sm" disabled={disabled} onClick={() => onChange([])}>Bỏ chọn</button>}
      </div>
      <input ref={input} type="file" accept="image/*" multiple hidden
        onChange={(e) => { onChange([...files, ...Array.from(e.target.files ?? [])].slice(0, 12)); e.target.value = ''; }} />
      {files.length > 0 && (
        <div className="photos">
          {files.map((f, i) => {
            const problem = photoProblem(f);
            return (
              <figure key={`${f.name}${f.size}${i}`} style={problem ? { outline: '2px solid var(--danger)' } : undefined}>
                {urls[i] && <img src={urls[i]} alt={f.name} />}
                {i === 0 && !problem && <span className="chip" style={{ position: 'absolute', left: 4, top: 4, background: 'var(--ink)', color: 'var(--ink-inverse)' }}>Ảnh bìa</span>}
                {problem && <span className="chip bad" style={{ position: 'absolute', left: 4, bottom: 4 }}>{problem}</span>}
                <span className="chip" style={{ position: 'absolute', right: 4, bottom: 4, fontSize: 11 }}>{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                <button type="button" aria-label={`Bỏ ảnh ${i + 1}`} disabled={disabled} onClick={() => onChange(files.filter((_, k) => k !== i))}
                  style={{ position: 'absolute', top: 4, right: 4 }}>×</button>
              </figure>
            );
          })}
        </div>
      )}
      {bad > 0 && <span className="error" role="alert">{bad} ảnh quá 10 MB hoặc sai định dạng — bấm × để bỏ trước khi tải.</span>}
      <span className="small muted">Ảnh gốc tối đa 10 MB, tối đa 12 ảnh mỗi lần. Ảnh được tự thu nhỏ trước khi tải lên. Ảnh đầu tiên là ảnh bìa.</span>
    </div>
  );
}

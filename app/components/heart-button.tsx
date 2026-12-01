'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Icon } from './icons';
import { toggleFavorite } from '@/app/khach-actions';

/** ♥ Lưu phòng vào "Phòng đã lưu" (cần đăng nhập). Đổi ngay trên màn hình, lưu ở nền. */
export function HeartButton({ slug, initial }: { slug: string; initial: boolean }) {
  const router = useRouter();
  const [saved, setSaved] = useState(initial);
  const [hint, setHint] = useState<string | null>(null);
  const [, start] = useTransition();
  return (
    <span style={{ position: 'relative' }}>
      <button type="button" className="round icon-btn" aria-pressed={saved} aria-label={saved ? 'Bỏ lưu phòng' : 'Lưu phòng vào danh sách quan tâm'} title={saved ? 'Đã lưu' : 'Lưu phòng'}
        style={saved ? { color: '#e11d48' } : undefined}
        onClick={() => {
          const next = !saved;
          setSaved(next);
          start(async () => {
            const r = await toggleFavorite(slug);
            if (r.login) { setSaved(!next); router.push(r.login); return; }
            if (r.error) { setSaved(!next); setHint(r.error); }
            else { setHint(r.saved ? 'Đã lưu vào Phòng đã lưu' : 'Đã bỏ lưu'); }
            setTimeout(() => setHint(null), 1800);
          });
        }}>
        <Icon name="heart" size={18} fill={saved ? 'currentColor' : 'none'} />
      </button>
      {hint && <span className="toast" role="status" style={{ position: 'fixed', top: 70, bottom: 'auto' }}>{hint}</span>}
    </span>
  );
}

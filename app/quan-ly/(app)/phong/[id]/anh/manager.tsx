'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Icon } from '@/app/components/icons';
import { PhotoPicker } from '@/app/components/photo-picker';
import { photoProblem, uploadRoomPhotos } from '@/lib/photo-upload';
export interface Photo { id: string; url: string; label?: string | null }
type Result = { error?: string };
/** Các thao tác máy chủ của một kho ảnh (ảnh phòng hoặc ảnh tòa nhà). */
export interface PhotoActions {
  prepare: (ownerId: string, items: { type: string; size: number }[]) => Promise<{ error?: string; uploads?: { path: string; token: string }[] }>;
  register: (ownerId: string, paths: string[]) => Promise<{ error?: string; count?: number }>;
  reorder: (ownerId: string, ids: string[]) => Promise<Result>;
  remove: (ownerId: string, photoId: string) => Promise<Result>;
  rename?: (ownerId: string, photoId: string, label: string) => Promise<Result>;
}
type Menu = { id: string; x: number; y: number } | null;

const LONG_PRESS_MS = 450; // giữ ngón tay để mở menu / bắt đầu kéo
const MOVE_TOLERANCE = 8;

/**
 * Kho ảnh của phòng (kiểu Airbnb): giữ & kéo để đổi chỗ (các ảnh khác tự dịch), thả tay là lưu.
 * Chuột phải / nhấn giữ: đặt ảnh bìa, chuyển lên trước, chuyển về sau, xoá. Ảnh đầu tiên là ảnh bìa.
 */
export function PhotoManager({ ownerId, subtitle, backHref, initial, actions, hint }: { ownerId: string; subtitle: string; backHref: string; initial: Photo[]; actions: PhotoActions; hint?: string }) {
  const roomId = ownerId;
  const router = useRouter();
  const [photos, setPhotos] = useState(initial);
  const [drag, setDrag] = useState<{ id: string; x: number; y: number; w: number; h: number; dx: number; dy: number } | null>(null);
  const [menu, setMenu] = useState<Menu>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const press = useRef<{ id: string; x: number; y: number; timer: number; started: boolean; pointer: string; moved: boolean } | null>(null);
  const before = useRef<string[]>([]);
  const grid = useRef<HTMLDivElement>(null);

  // Dữ liệu từ máy chủ thay đổi (ví dụ vừa thêm ảnh) → cập nhật lưới.
  const key = initial.map((p) => p.id).join(',');
  useEffect(() => { setPhotos(initial); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(null), 2200); };

  async function persist(next: Photo[], msg: string) {
    const prev = photos;
    setPhotos(next);
    const r = await actions.reorder(roomId, next.map((p) => p.id));
    if (r.error) { setPhotos(prev); flash(r.error); } else { flash(msg); router.refresh(); }
  }
  const moveTo = (id: string, to: number) => { const rest = photos.filter((p) => p.id !== id); rest.splice(Math.max(0, Math.min(to, rest.length)), 0, photos.find((p) => p.id === id)!); return rest; };

  // ----- kéo thả bằng Pointer Events (chuột + cảm ứng)
  function startDrag(id: string, x: number, y: number) {
    const el = grid.current?.querySelector<HTMLElement>(`[data-id="${id}"]`);
    if (!el) return;
    const r = el.getBoundingClientRect();
    before.current = photos.map((p) => p.id);
    setMenu(null);
    setDrag({ id, x, y, w: r.width, h: r.height, dx: x - r.left, dy: y - r.top });
    navigator.vibrate?.(15);
  }
  function onPointerDown(e: React.PointerEvent, id: string) {
    if (e.button !== 0) return;
    const timer = window.setTimeout(() => {
      const p = press.current;
      if (!p || p.moved) return;
      if (p.pointer === 'mouse') return;
      // Cảm ứng: giữ yên → mở menu; nếu sau đó kéo đi thì chuyển sang kéo ảnh.
      setMenu({ id, x: p.x, y: p.y });
      p.started = true;
    }, LONG_PRESS_MS);
    press.current = { id, x: e.clientX, y: e.clientY, timer, started: false, pointer: e.pointerType, moved: false };
  }
  useEffect(() => {
    function move(e: PointerEvent) {
      const p = press.current;
      if (p && !drag) {
        const far = Math.hypot(e.clientX - p.x, e.clientY - p.y) > MOVE_TOLERANCE;
        if (far) {
          p.moved = true;
          // Chuột: kéo ngay. Cảm ứng: chỉ kéo sau khi đã nhấn giữ (để còn cuộn trang bình thường).
          if (p.pointer === 'mouse' || p.started) { window.clearTimeout(p.timer); startDrag(p.id, e.clientX, e.clientY); }
          else { window.clearTimeout(p.timer); press.current = null; }
        }
        return;
      }
      if (!drag) return;
      e.preventDefault();
      setDrag((d) => (d ? { ...d, x: e.clientX, y: e.clientY } : d));
      const under = document.elementsFromPoint(e.clientX, e.clientY).find((n) => (n as HTMLElement).dataset?.id && (n as HTMLElement).dataset.id !== drag.id) as HTMLElement | undefined;
      if (under) {
        const to = photos.findIndex((p) => p.id === under.dataset.id);
        const from = photos.findIndex((p) => p.id === drag.id);
        if (to !== -1 && to !== from) setPhotos(moveTo(drag.id, to));
      }
    }
    function up() {
      const p = press.current;
      if (p) window.clearTimeout(p.timer);
      press.current = null;
      if (drag) {
        const changed = photos.map((x) => x.id).join(',') !== before.current.join(',');
        setDrag(null);
        if (changed) persist(photos, photos[0].id !== before.current[0] ? 'Đã lưu thứ tự · ảnh bìa mới' : 'Đã lưu thứ tự ảnh');
      }
    }
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
  });
  useEffect(() => {
    if (!menu) return;
    const close = (e: Event) => { if (!(e.target as HTMLElement).closest?.('.ctx-menu')) setMenu(null); };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(null);
    window.addEventListener('pointerdown', close); window.addEventListener('keydown', esc); window.addEventListener('scroll', () => setMenu(null), { once: true });
    return () => { window.removeEventListener('pointerdown', close); window.removeEventListener('keydown', esc); };
  }, [menu]);

  const idx = menu ? photos.findIndex((p) => p.id === menu.id) : -1;
  const act = async (what: 'cover' | 'prev' | 'next' | 'delete' | 'rename') => {
    if (!menu) return;
    const id = menu.id; setMenu(null);
    if (what === 'cover') return persist(moveTo(id, 0), 'Đã đặt làm ảnh bìa');
    if (what === 'prev') return persist(moveTo(id, idx - 1), 'Đã chuyển lên trước');
    if (what === 'next') return persist(moveTo(id, idx + 1), 'Đã chuyển về sau');
    if (what === 'rename') {
      const cur = photos.find((p) => p.id === id);
      const label = window.prompt('Tên ảnh (ví dụ: Sân thượng, Quầy cafe). Để trống để bỏ tên.', cur?.label ?? '');
      if (label === null || !actions.rename) return;
      const prev = photos; setPhotos(photos.map((p) => (p.id === id ? { ...p, label: label.trim() || null } : p)));
      const r = await actions.rename(roomId, id, label.trim());
      if (r.error) { setPhotos(prev); flash(r.error); } else { flash('Đã đổi tên ảnh'); router.refresh(); }
      return;
    }
    if (!window.confirm('Xoá ảnh này?')) return;
    const prev = photos; setPhotos(photos.filter((p) => p.id !== id));
    const r = await actions.remove(roomId, id);
    if (r.error) { setPhotos(prev); flash(r.error); } else { flash('Đã xoá ảnh'); router.refresh(); }
  };

  const dragged = drag && photos.find((p) => p.id === drag.id);
  return (
    <main className="staff-body" style={{ userSelect: drag ? 'none' : undefined }}>
      <div className="staff-head">
        <Link className="round" href={backHref} aria-label="Quay lại"><Icon name="back" size={18} /></Link>
        <h1 className="h1" style={{ flex: 1, textAlign: 'center', fontSize: 18 }}>Quản lý ảnh</h1>
        <button className="round" aria-label="Thêm ảnh" onClick={() => setAdding((a) => !a)}><Icon name="plus" size={18} /></button>
      </div>
      <div>
        <h2 className="h1" style={{ fontSize: 26 }}>Tất cả ảnh</h2>
        <p className="small muted" style={{ margin: '4px 0 0' }}>{subtitle} · {photos.length} ảnh · giữ và kéo để đổi chỗ · chuột phải hoặc nhấn giữ để mở menu</p>
        {hint && <p className="small muted" style={{ margin: '4px 0 0' }}>{hint}</p>}
      </div>

      {adding && (
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <b>Thêm ảnh</b>
          <PhotoPicker files={files} onChange={setFiles} disabled={!!busy} />
          <button className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }} disabled={!files.length || files.some((f) => photoProblem(f)) || !!busy}
            onClick={async () => {
              try {
                const n = await uploadRoomPhotos(roomId, files, actions.prepare, actions.register, (d, t) => setBusy(`Đang tải ${d}/${t}…`));
                setFiles([]); setAdding(false); flash(`Đã thêm ${n} ảnh`); router.refresh();
              } catch (e) { flash(e instanceof Error ? e.message : 'Không tải được ảnh'); }
              finally { setBusy(null); }
            }}>{busy ? <><span className="spin" aria-hidden />{busy}</> : `Tải ${files.length || ''} ảnh lên`}</button>
        </section>
      )}

      {photos.length === 0 ? <div className="empty-box">Chưa có ảnh. Bấm + để thêm.</div> : (
        <div ref={grid} className="gallery-grid">
          {photos.map((p, i) => (
            <div key={p.id} data-id={p.id} className={`tile${drag?.id === p.id ? ' ghost' : ''}`}
              onPointerDown={(e) => onPointerDown(e, p.id)}
              onContextMenu={(e) => { e.preventDefault(); setMenu({ id: p.id, x: e.clientX, y: e.clientY }); }}
              tabIndex={0} aria-label={`Ảnh ${i + 1}${i === 0 ? ', ảnh bìa' : ''}`}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === 'ContextMenu') { const r = e.currentTarget.getBoundingClientRect(); setMenu({ id: p.id, x: r.left + 20, y: r.top + 20 }); } }}>
              <img src={p.url} alt="" draggable={false} loading={i > 5 ? 'lazy' : 'eager'} />
              {i === 0 && <span className="cover-tag">Ảnh bìa</span>}
              {p.label && <span className="cover-tag" style={{ top: 'auto', bottom: 12 }}>{p.label}</span>}
            </div>
          ))}
        </div>
      )}

      {drag && dragged && (
        <div className="tile lifted" style={{ position: 'fixed', left: drag.x - drag.dx, top: drag.y - drag.dy, width: drag.w, height: drag.h, pointerEvents: 'none', zIndex: 50 }}>
          <img src={dragged.url} alt="" />
        </div>
      )}

      {menu && idx !== -1 && (
        <div className="ctx-menu" role="menu" style={{ left: Math.min(menu.x, (typeof window !== 'undefined' ? window.innerWidth : 400) - 220), top: Math.min(menu.y, (typeof window !== 'undefined' ? window.innerHeight : 800) - 230) }}>
          <button role="menuitem" disabled={idx === 0} onClick={() => act('cover')}>★ Đặt làm ảnh bìa</button>
          <button role="menuitem" disabled={idx === 0} onClick={() => act('prev')}>← Chuyển lên trước</button>
          <button role="menuitem" disabled={idx === photos.length - 1} onClick={() => act('next')}>→ Chuyển về sau</button>
          {actions.rename && <button role="menuitem" onClick={() => act('rename')}>✎ Đặt tên ảnh</button>}
          <hr />
          <button role="menuitem" className="danger" onClick={() => act('delete')}>Xoá ảnh</button>
        </div>
      )}
      {toast && <div className="toast" role="status">{toast}</div>}
    </main>
  );
}

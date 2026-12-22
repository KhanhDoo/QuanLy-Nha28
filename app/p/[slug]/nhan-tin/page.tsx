import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireCustomer } from '@/lib/auth/customer';
import { roomShareImage, roomShareTitle, shareTags } from '@/lib/share';
import { getRoomBySlug } from '@/lib/booking/queries';
import { listMessages } from '@/lib/staff/queries';
import { fmtDay, fmtTime, fmtDate } from '@/lib/booking/time';
import { Icon } from '@/app/components/icons';
import { AutoRefresh } from '@/app/components/auto-refresh';
import { MessageForm } from './message-form';

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const r = await getRoomBySlug(params.slug);
  if (!r) return { title: 'Nhắn quản lý' };
  return { title: 'Nhắn quản lý', ...shareTags({ title: `Nhắn quản lý · ${roomShareTitle(r)}`, description: `Hỏi quản lý về giá, giờ xem, giấy tờ của ${r.name}.`, url: `/p/${r.slug}/nhan-tin`, image: roomShareImage(r), alt: r.name }) };
}
export const dynamic = 'force-dynamic';

/** Khách nhắn quản lý (QL-26). Quản lý trả lời trên web hoặc Telegram; khách nhận email báo có tin mới. */
export default async function CustomerChat({ params }: { params: { slug: string } }) {
  const room = await getRoomBySlug(params.slug);
  if (!room) notFound();
  const c = await requireCustomer(`/p/${room.slug}/nhan-tin`, { needPhone: false });
  const msgs = await listMessages(c.id, room.id);
  return (
    <div className="shell">
      <div className="topbar">
        <Link className="round" href={`/p/${room.slug}`} aria-label="Quay lại"><Icon name="back" size={18} /></Link>
        <div className="topbar-title">Nhắn quản lý · {room.name}</div>
        <span style={{ width: 36 }} />
      </div>
      <main className="shell-body">
        <AutoRefresh every={10} />
        <div className="chat">
          {msgs.length === 0 && <p className="note" style={{ margin: 0 }}>Hỏi về giá, giờ xem, giấy tờ… Quản lý sẽ trả lời tại đây và bạn nhận email khi có trả lời.</p>}
          {msgs.map((m) => (
            <div key={m.id} className={`bubble ${m.direction === 'customer' ? 'me' : 'them'}`}>
              {m.body}
              <small>{m.direction === 'staff' ? `${m.staff_name ?? 'Quản lý'} · ` : ''}{fmtTime(m.created_at)} · {fmtDate(m.created_at)}</small>
            </div>
          ))}
        </div>
        <MessageForm slug={room.slug} />
      </main>
    </div>
  );
}

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '@/app/components/icons';

const TABS = [
  { href: '/quan-ly', label: 'Việc cần làm', icon: 'list', match: (p: string) => p === '/quan-ly' || p.startsWith('/quan-ly/lich-hen') || p.startsWith('/quan-ly/dat-giup') || p.startsWith('/quan-ly/tim') },
  { href: '/quan-ly/lich', label: 'Lịch', icon: 'cal', match: (p: string) => p.startsWith('/quan-ly/lich') && !p.startsWith('/quan-ly/lich-hen') },
  { href: '/quan-ly/phong', label: 'Phòng', icon: 'home', match: (p: string) => p.startsWith('/quan-ly/phong') },
  { href: '/quan-ly/tin-nhan', label: 'Tin nhắn', icon: 'chat', match: (p: string) => p.startsWith('/quan-ly/tin-nhan') },
  { href: '/quan-ly/tai-khoan', label: 'Khác', icon: 'more', match: (p: string) => ['/quan-ly/tai-khoan', '/quan-ly/khach', '/quan-ly/quan-tri'].some((x) => p.startsWith(x)) },
];

export function StaffNav({ unread, urgent }: { unread: number; urgent: number }) {
  const path = usePathname();
  return (
    <div className="tabs">
      <nav aria-label="Trang quản lý">
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} className="tab" aria-current={t.match(path) ? 'page' : undefined}>
            <Icon name={t.icon} size={22} />
            {t.label}
            {t.icon === 'chat' && unread > 0 && <span className="badge" aria-label={`${unread} tin chưa đọc`}>{unread > 9 ? '9+' : unread}</span>}
            {t.icon === 'list' && urgent > 0 && <span className="badge" aria-label={`${urgent} việc gấp`}>{urgent > 9 ? '9+' : urgent}</span>}
          </Link>
        ))}
      </nav>
    </div>
  );
}

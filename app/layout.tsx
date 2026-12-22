import type { Metadata, Viewport } from 'next';
import { Be_Vietnam_Pro } from 'next/font/google';
import './globals.css';
import { Suspense } from 'react';
import { siteUrl } from '@/lib/env';
import { DEFAULT_SHARE_TEXT, DEFAULT_SHARE_TITLE, shareTags } from '@/lib/share';
import { Analytics } from '@/app/components/analytics';

const font = Be_Vietnam_Pro({ subsets: ['latin', 'vietnamese'], weight: ['400', '500', '600', '700'], variable: '--font-be-vietnam', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: 'Nhà 28', template: '%s · Nhà 28' },
  // Trang nào không khai báo riêng vẫn có ảnh và mô tả khi gửi đường dẫn.
  ...shareTags({ title: DEFAULT_SHARE_TITLE, description: DEFAULT_SHARE_TEXT }),
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={font.variable}>
      <body>
        {children}
        <Suspense fallback={null}><Analytics /></Suspense>
      </body>
    </html>
  );
}

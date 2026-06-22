import type { Metadata } from 'next';
import { Be_Vietnam_Pro } from 'next/font/google';
import './globals.css';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { MessengerBubble } from '@/components/MessengerBubble';

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['vietnamese', 'latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  display: 'swap',
  variable: '--font-be-vietnam',
});

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/v1';


export const metadata: Metadata = {
  title: { default: 'BrSE Online — Luyện thi BrSE Certification cùng Mentor thực chiến', template: '%s | BrSE Online' },
  description: 'Học với mentor có nhiều năm kinh nghiệm, đang làm việc tại Nhật Bản. Cam kết PASS chứng chỉ nếu học trên 80% buổi — hoặc học lại miễn phí.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://brseonline.com'),
  openGraph: {
    type: 'website',
    siteName: 'BrSE Online',
    title: 'BrSE Online — Luyện thi BrSE Certification cùng Mentor thực chiến',
    description: 'Học với mentor có nhiều năm kinh nghiệm, đang làm việc tại Nhật Bản.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={beVietnamPro.variable}>
      <body className="antialiased" style={{ fontFamily: 'var(--font-be-vietnam), ui-sans-serif, system-ui, sans-serif' }}>
        <PublicHeader />
        <main className="min-h-screen">{children}</main>
        <PublicFooter />
        <MessengerBubble />
      </body>
    </html>
  );
}

import type { Metadata } from 'next';
import { Be_Vietnam_Pro } from 'next/font/google';
import './globals.css';
import { SearchTrigger } from '@/components/SearchModal';

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['vietnamese', 'latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-be-vietnam',
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3001';

export const metadata: Metadata = {
  title: { default: 'LMS Blog', template: '%s | LMS Blog' },
  description: 'Bài viết, hướng dẫn và kiến thức về BrSE và IT từ cộng đồng LMS.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_BLOG_URL || 'http://blog.localhost:3002'),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={beVietnamPro.variable}>
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased flex flex-col" style={{ fontFamily: 'var(--font-be-vietnam), ui-sans-serif, system-ui, sans-serif' }}>

        {/* ── Header ───────────────────────────────────────────────── */}
        <header className="sticky top-0 z-50" style={{ backgroundColor: '#1c1917' }}>
          <div className="max-w-screen-xl mx-auto px-4 h-20 flex items-center gap-6">

            {/* Logo */}
            <a href="/" className="flex items-center gap-3 shrink-0">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-lg select-none" style={{ backgroundColor: '#d97706' }}>
                L
              </div>
              <div className="flex flex-col leading-tight">
                <span className="font-bold text-xl leading-tight text-white">
                  <span style={{ color: '#f59e0b' }}>LMS</span> Blog
                </span>
                <span className="text-stone-400 text-sm leading-tight hidden sm:block">Blog · Cộng đồng VN</span>
              </div>
            </a>

            {/* Nav */}
            <nav className="flex items-center gap-2 text-base">
              <a href="/"
                className="px-4 py-2 rounded-full font-semibold text-white transition-colors"
                style={{ backgroundColor: '#d97706' }}>
                Trang chủ
              </a>
              <a href="/tags"
                className="px-4 py-2 rounded-full font-medium text-stone-300 hover:text-white hover:bg-stone-700 transition-colors">
                Tags
              </a>
            </nav>

            {/* Search — grows */}
            <div className="flex-1 flex justify-center max-w-sm mx-auto">
              <SearchTrigger />
            </div>

            {/* Auth */}
            <div className="flex items-center gap-3 shrink-0">
              <a href={`${SITE_URL}/login`}
                className="text-base font-medium text-stone-300 hover:text-white transition-colors hidden md:inline">
                Đăng nhập
              </a>
              <a href={`${SITE_URL}/register`}
                className="px-5 py-2 text-sm font-bold rounded-full text-white transition-all hover:opacity-90"
                style={{ backgroundColor: '#d97706' }}>
                Đăng ký
              </a>
            </div>
          </div>
        </header>

        {/* ── Main ── */}
        <main className="flex-1">{children}</main>

        {/* ── Footer ── */}
        <footer className="mt-16 py-8 px-4" style={{ backgroundColor: '#1c1917' }}>
          <p className="text-center text-sm text-stone-400">
            © {new Date().getFullYear()} <span style={{ color: '#f59e0b' }}>LMS Blog</span> — Blog chuyên về BrSE và IT dành cho cộng đồng Việt Nam
          </p>
        </footer>

      </body>
    </html>
  );
}

'use client';
import Link from 'next/link';
import { useState } from 'react';

const BLOG_URL = process.env.NEXT_PUBLIC_BLOG_URL || 'http://localhost:3002';

function BridgeIcon() {
  return (
    <svg width="30" height="22" viewBox="0 0 30 22" fill="none" aria-hidden="true">
      {/* Road deck */}
      <rect x="0" y="16" width="30" height="2.5" rx="1.25" fill="currentColor" />
      {/* Left tower */}
      <rect x="7.5" y="4" width="2.5" height="12" rx="1.25" fill="currentColor" />
      {/* Right tower */}
      <rect x="20" y="4" width="2.5" height="12" rx="1.25" fill="currentColor" />
      {/* Main catenary cable */}
      <path d="M0 10 Q8.75 17 15 16 Q21.25 15 30 10" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* Vertical hangers */}
      <line x1="4" y1="11" x2="4" y2="16" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
      <line x1="12" y1="15" x2="12" y2="16" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
      <line x1="18" y1="15" x2="18" y2="16" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
      <line x1="26" y1="11" x2="26" y2="16" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
      {/* Tower caps */}
      <rect x="6" y="3" width="5.5" height="2" rx="1" fill="currentColor" />
      <rect x="18.5" y="3" width="5.5" height="2" rx="1" fill="currentColor" />
    </svg>
  );
}

export function PublicHeader() {
  const [open, setOpen] = useState(false);

  const navLinks = [
    { href: '#về-chúng-tôi', label: 'Về BrSE Online' },
    { href: '#chương-trình-đào-tạo', label: 'Khoá học' },
    { href: '#bảng-giá', label: 'Học phí' },
    { href: '#faq', label: 'FAQ' },
  ];

  return (
    <header className="sticky top-0 z-50 border-b shadow-sm" style={{ backgroundColor: '#f8fafc', borderColor: '#e2e8f0' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link href="/" className="flex items-center gap-3 font-bold text-2xl" style={{ color: '#d97706' }}>
            <svg width="38" height="28" viewBox="0 0 30 22" fill="none" aria-hidden="true">
              <rect x="0" y="16" width="30" height="2.5" rx="1.25" fill="currentColor" />
              <rect x="7.5" y="4" width="2.5" height="12" rx="1.25" fill="currentColor" />
              <rect x="20" y="4" width="2.5" height="12" rx="1.25" fill="currentColor" />
              <path d="M0 10 Q8.75 17 15 16 Q21.25 15 30 10" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
              <line x1="4" y1="11" x2="4" y2="16" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
              <line x1="12" y1="15" x2="12" y2="16" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
              <line x1="18" y1="15" x2="18" y2="16" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
              <line x1="26" y1="11" x2="26" y2="16" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
              <rect x="6" y="3" width="5.5" height="2" rx="1" fill="currentColor" />
              <rect x="18.5" y="3" width="5.5" height="2" rx="1" fill="currentColor" />
            </svg>
            <span><span style={{ color: '#d97706' }}>BrSE</span><span className="text-slate-700"> Online</span></span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((l) =>
              l.external ? (
                <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer"
                  className="text-slate-500 hover:text-slate-800 text-base font-medium transition-colors">
                  {l.label}
                </a>
              ) : (
                <a key={l.href} href={l.href}
                  className="text-slate-500 hover:text-slate-800 text-base font-medium transition-colors flex items-center gap-1">
                  {l.label}
                  {l.badge && (
                    <span className="text-xs font-bold px-1.5 py-0.5 rounded text-white"
                      style={{ backgroundColor: '#d97706' }}>{l.badge}</span>
                  )}
                </a>
              )
            )}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <a href="http://localhost:3003" target="_blank" rel="noopener noreferrer"
              className="px-6 py-2.5 text-base font-semibold rounded-full transition-colors"
              style={{ border: '1.5px solid #d97706', color: '#d97706', backgroundColor: 'transparent' }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#fff7ed')}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}>
              Trang thành viên
            </a>
            <a href="#liên-hệ"
              className="px-7 py-2.5 text-base font-bold rounded-full transition-all hover:opacity-90"
              style={{ backgroundColor: '#d97706', color: '#fff' }}>
              Đăng ký ngay
            </a>
          </div>

          {/* Mobile hamburger */}
          <button className="lg:hidden p-2" style={{ color: '#334155' }} onClick={() => setOpen(!open)} aria-label="Menu">
            <div className="space-y-1.5">
              <span className="block w-7 h-0.5 bg-slate-400" />
              <span className="block w-7 h-0.5 bg-slate-400" />
              <span className="block w-7 h-0.5 bg-slate-400" />
            </div>
          </button>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="lg:hidden pb-4 border-t pt-2" style={{ borderColor: '#e2e8f0' }}>
            {navLinks.map((l) => (
              <a key={l.href} href={l.href}
                className="flex items-center gap-2 py-3 text-slate-600 hover:text-slate-900 text-base"
                onClick={() => setOpen(false)}>
                {l.label}
                {l.badge && (
                  <span className="text-xs font-bold px-1.5 py-0.5 rounded text-white"
                    style={{ backgroundColor: '#d97706' }}>{l.badge}</span>
                )}
              </a>
            ))}
            <a href="#liên-hệ" className="mt-3 w-full py-3 text-base font-bold text-center rounded-full block"
              style={{ backgroundColor: '#d97706', color: '#fff' }}>
              Đăng ký ngay →
            </a>
          </div>
        )}
      </div>
    </header>
  );
}

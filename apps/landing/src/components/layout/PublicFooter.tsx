export function PublicFooter() {
  return (
    <footer style={{ backgroundColor: '#f8fafc', borderTop: '1px solid #e2e8f0' }} className="text-gray-500">
      <div className="max-w-3xl mx-auto px-4 py-14 text-center">

        {/* Logo */}
        <div className="flex items-center justify-center gap-2.5 mb-6">
          <svg width="28" height="20" viewBox="0 0 30 22" fill="none" style={{ color: '#d97706' }}>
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
          <span className="font-bold text-xl">
            <span style={{ color: '#d97706' }}>BrSE</span>
            <span className="text-slate-700"> Online</span>
          </span>
        </div>

        {/* Description */}
        <p className="text-sm leading-relaxed text-gray-500 max-w-lg mx-auto mb-8">
          BrSE Online cung cấp chương trình đào tạo Bridge System Engineer thực chiến,
          giúp kỹ sư Việt Nam làm việc hiệu quả trong môi trường dự án Nhật Bản.
        </p>

        {/* Nav links */}
        <nav className="flex flex-wrap items-center justify-center gap-6 text-sm mb-10">
          <a href="#về-chúng-tôi" className="hover:text-gray-800 transition-colors">Về chúng tôi</a>
          <a href="#chương-trình-đào-tạo" className="hover:text-gray-800 transition-colors">Khoá học</a>
          <a href="#bảng-giá" className="hover:text-gray-800 transition-colors">Học phí</a>
          <a href="#faq" className="hover:text-gray-800 transition-colors">FAQ</a>
          <a href="#liên-hệ" className="hover:text-gray-800 transition-colors">Liên hệ</a>
          <a href="mailto:tuanpham.pes@gmail.com" className="hover:text-gray-800 transition-colors">Email</a>
        </nav>

        {/* Copyright */}
        <div className="border-t border-gray-200 pt-6 text-xs text-gray-400">
          © {new Date().getFullYear()} BrSE Online. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

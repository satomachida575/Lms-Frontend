import type { Metadata } from 'next';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/v1';
const BACKEND_BASE = API_URL.replace(/\/v1$/, '');

interface InstructorItem {
  id: string;
  full_name: string;
  avatar_url: string | null;
  job_title: string | null;
  location: string | null;
  years_experience: number | null;
  bio: string | null;
}

async function getInstructors(): Promise<InstructorItem[]> {
  try {
    const res = await fetch(`${API_URL}/instructors`, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data ?? [];
  } catch { return []; }
}

interface CourseItem {
  id: string; slug: string; code: string | null; title: string;
  short_description: string | null; price: number; level: string;
  category: { name: string } | null;
}

async function getPublishedCourses(): Promise<CourseItem[]> {
  try {
    const res = await fetch(`${API_URL}/courses?limit=12&sort=created_at_desc`, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data ?? [];
  } catch { return []; }
}

function formatPrice(price: number) {
  if (price === 0) return 'Liên hệ';
  return price.toLocaleString('vi-VN') + ' ₫';
}

const LEVEL_COLORS: Record<string, string> = { BEGINNER: '#10b981', INTERMEDIATE: '#f59e0b', ADVANCED: '#ef4444' };
const LEVEL_LABELS: Record<string, string> = { BEGINNER: 'Cơ bản', INTERMEDIATE: 'Trung cấp', ADVANCED: 'Nâng cao' };

export const metadata: Metadata = {
  title: 'BrSE Online — BrSE Certification chinh phục cùng Mentor thực chiến',
  description: 'Học với mentor có nhiều năm kinh nghiệm, đang làm việc tại Nhật Bản. Cam kết PASS chứng chỉ nếu học trên 80% buổi — hoặc học lại miễn phí.',
};

// Theme 2 — Midnight Gold (nâu đen ấm + vàng amber)
const V = '#f59e0b';    // amber-500
const VL = '#fde68a';   // amber-200
const DARK = '#1c1917'; // stone-900
const NAVY = '#292524'; // stone-800
const CARD = '#44403c'; // stone-700
const CARD2 = '#57534e'; // stone-600
const LIGHT = '#fffbeb'; // amber-50

const whyChoose = [
  { icon: '🎯', title: 'Giáo trình thực chiến', desc: 'Biên soạn từ dự án Nhật thật — không lý thuyết suông. Template tài liệu chuẩn Nhật có thể dùng ngay trong công việc.' },
  { icon: '🗾', title: 'Mentor BrSE tại Nhật', desc: 'Tất cả mentor đang làm việc tại Nhật, hiểu rõ những gì công ty Nhật thật sự cần từ một BrSE.' },
  { icon: '📚', title: 'Học đa dạng hình thức', desc: 'Video bài giảng + tài liệu + bài tập thực hành cho mỗi chủ đề. Xem lại bao nhiêu lần tùy thích.' },
  { icon: '👥', title: 'Nhóm nhỏ + Mentor 1-1', desc: 'Mentor theo sát từng học viên. Phản hồi trong vòng 24 giờ cho mọi câu hỏi kỹ thuật qua email hoặc group chat.' },
];

const features = [
  {
    icon: '🎥', title: 'Video bài giảng chất lượng cao', sub: 'HỌC MỌI LÚC MỌI NƠI',
    desc: 'Xem video bài giảng theo tiến độ riêng — không có deadline cứng. Tua lại bao nhiêu lần tùy thích, truy cập trọn đời.',
    points: ['Bài giảng ngắn gọn, đúng trọng tâm — không lan man', 'Giải thích thuật ngữ kỹ thuật Nhật-Anh-Việt song song', 'Ví dụ lấy từ dự án thật tại Nhật Bản', 'Truy cập video & tài liệu vĩnh viễn — không hết hạn'],
    light: true,
  },
  {
    icon: '📄', title: 'Tài liệu chuẩn Nhật dùng ngay', sub: 'TEMPLATE THỰC TẾ',
    desc: 'Template tài liệu theo chuẩn Nhật — từ yêu cầu nghiệp vụ đến thiết kế cơ bản. Thực hành V-Model từ dự án thật.',
    points: ['Template 要件定義 (yêu cầu nghiệp vụ) chuẩn Nhật', 'Mẫu tài liệu thiết kế cơ bản và chi tiết', 'Bài tập mô phỏng dự án thật — không chỉ lý thuyết', 'Từ điển thuật ngữ IT Nhật-Việt kèm theo'],
    light: false,
  },
  {
    icon: '💬', title: 'Thực hành giao tiếp kỹ thuật', sub: 'ROLEPLAY TÌNH HUỐNG THẬT',
    desc: 'Roleplay tình huống giao tiếp với khách hàng Nhật — từ họp yêu cầu đến báo cáo tiến độ và xử lý phát sinh.',
    points: ['Roleplay tình huống họp kỹ thuật với khách hàng Nhật', 'Cách viết email kỹ thuật và báo cáo tiến độ', 'Xử lý tình huống khó: đổi yêu cầu, bug critical', 'Thuật ngữ IT trong cuộc họp Nhật — phát âm & cách dùng'],
    light: true,
  },
  {
    icon: '🏅', title: 'Cộng đồng học viên + Chứng nhận', sub: 'KHÔNG HỌC MỘT MÌNH',
    desc: 'Tham gia cộng đồng BrSE — hỏi mentor và học viên khác bất cứ lúc nào. Nhận chứng nhận có giá trị khi hoàn thành.',
    points: ['Group chat riêng — mentor phản hồi trong 24h', 'Trao đổi với học viên BrSE từ khắp Việt Nam', 'Chứng nhận hoàn thành khoá học — thêm vào CV', 'Cập nhật xu hướng tuyển dụng BrSE liên tục'],
    light: false,
  },
];

const pricingPlans = [
  {
    name: 'Khoá đơn lẻ', price: '???', unit: '/ khoá', popular: false,
    desc: 'Phù hợp nếu bạn muốn học thử một chủ đề cụ thể trước.',
    features: ['Truy cập 1 khoá học vĩnh viễn', 'Video bài giảng + tài liệu', 'Bài tập thực hành', 'Chứng nhận hoàn thành'],
    cta: 'Xem khoá học', href: '#chương-trình-đào-tạo',
  },
  {
    name: 'Gói 3 khoá', price: '???', unit: 'tiết kiệm 20%', popular: true,
    desc: 'Lộ trình học BrSE toàn diện — từ tài liệu đến giao tiếp kỹ thuật.',
    features: ['Tất cả quyền lợi Khoá đơn', 'Chọn tự do 3 khoá bất kỳ', 'Ưu tiên hỗ trợ từ mentor', 'Chứng nhận 3 khoá học'],
    cta: 'Liên hệ đăng ký', href: '#liên-hệ',
  },
  {
    name: 'Toàn quyền truy cập', price: '???', unit: 'mua một lần', popular: false,
    desc: 'Truy cập tất cả khoá học hiện tại và tương lai — vĩnh viễn.',
    features: ['Tất cả quyền lợi Gói 3 khoá', 'Toàn bộ khoá học hiện có & tương lai', 'Session mentor 1-1 (1 buổi)', 'Hoàn tiền 100% trong 7 ngày'],
    cta: 'Liên hệ đăng ký', href: '#liên-hệ',
  },
];

const testimonials = [
  { name: 'A.T.T', role: 'Developer → BrSE', plan: 'Gói 3 khoá', quote: 'Sau 3 tháng học, tôi tự tin ứng tuyển vị trí BrSE và pass được vòng phỏng vấn kỹ thuật. Template tài liệu học được dùng ngay trong dự án thật.' },
  { name: 'N.H.P', role: 'BrSE mới 1 năm', plan: 'Khoá đơn lẻ', quote: 'Trước đây viết 要件定義 rất mơ hồ vì chưa biết chuẩn Nhật. Sau khoá học tôi có template rõ ràng, khách hàng Nhật không còn phải sửa nhiều nữa.' },
  { name: 'M.Q.D', role: 'IT Engineer → BrSE', plan: 'Toàn quyền truy cập', quote: 'Mentor phản hồi rất nhanh — câu hỏi kỹ thuật thường được giải đáp trong vài tiếng. Không cảm giác học một mình.' },
];

const faqs = [
  { q: 'BrSE là gì và tại sao cần học kỹ năng BrSE?', a: 'BrSE (Bridge System Engineer) là kỹ sư IT cầu nối giữa công ty Nhật và đội phát triển Việt Nam. BrSE cần hiểu cả kỹ thuật lẫn nghiệp vụ, biết làm tài liệu theo chuẩn Nhật và giao tiếp được với khách hàng Nhật. Nhu cầu tuyển dụng BrSE tăng mạnh do offshoring IT Nhật-Việt ngày càng phổ biến.' },
  { q: 'Khoá học phù hợp với ai?', a: 'Phù hợp với: Developer muốn chuyển sang vị trí BrSE; Fresher IT muốn định hướng làm việc với công ty Nhật; BrSE mới đi làm muốn nâng cao kỹ năng tài liệu và giao tiếp kỹ thuật.' },
  { q: 'Học xong có làm được BrSE ngay không?', a: 'Khoá học trang bị đầy đủ kỹ năng nền tảng: viết tài liệu yêu cầu, thiết kế hệ thống, quản lý dự án, giao tiếp kỹ thuật Nhật-Việt. Kết hợp với kinh nghiệm lập trình hiện có, bạn hoàn toàn đủ năng lực ứng tuyển vị trí BrSE.' },
  { q: 'Mỗi khoá học kéo dài bao lâu?', a: 'Mỗi khoá học gồm 4 bài học, tổng thời lượng khoảng 8 giờ học. Học viên có thể học theo tiến độ riêng — không có deadline cứng. Video và tài liệu được lưu trữ để xem lại bất cứ lúc nào.' },
  { q: 'Học phí có hoàn lại không?', a: 'Nếu học viên không hài lòng trong 7 ngày đầu sau khi đăng ký, sẽ được hoàn học phí 100% mà không cần giải thích lý do.' },
  { q: 'Sau khi học xong có nhận chứng nhận không?', a: 'Có. Sau khi hoàn thành tất cả bài học và bài tập thực hành, học viên nhận chứng nhận hoàn thành khoá học có chữ ký của mentor. Chứng nhận này có thể đính kèm trong CV khi ứng tuyển.' },
  { q: 'Hỗ trợ học viên như thế nào sau khi mua khoá?', a: 'Học viên được tham gia group chat riêng — có thể hỏi mentor và các học viên khác bất cứ lúc nào. Mentor phản hồi trong vòng 24 giờ cho các câu hỏi kỹ thuật.' },
  { q: 'Có cần biết tiếng Nhật để học không?', a: 'Không bắt buộc. Tất cả bài giảng bằng tiếng Việt. Các thuật ngữ kỹ thuật Nhật được giải thích rõ ràng trong từng bài. Khoá "Kỹ Năng Giao Tiếp IT Nhật" sẽ giúp bạn làm quen với tiếng Nhật trong môi trường dự án IT.' },
];

export default async function HomePage() {
  const [publishedCourses, instructors] = await Promise.all([getPublishedCourses(), getInstructors()]);

  return (
    <div>

      {/* ── HERO ── */}
      <section className="relative overflow-hidden text-white" style={{ minHeight: '90vh' }}>
        {/* Background image */}
        <div className="absolute inset-0"
          style={{ backgroundImage: 'url(/hero-bg.jpg)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
        {/* Dark overlay — giữ chữ đọc được */}
        <div className="absolute inset-0"
          style={{ background: `linear-gradient(135deg, ${DARK}e6 0%, ${NAVY}cc 50%, ${DARK}99 100%)` }} />
        {/* Amber glow accent */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 right-20 w-96 h-96 rounded-full opacity-15"
            style={{ background: `radial-gradient(circle, ${V}, transparent)`, filter: 'blur(80px)' }} />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 py-20 lg:py-28 flex flex-col lg:flex-row items-center gap-16">
          <div className="flex-1 text-center lg:text-left">
            {/* Badge pill */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-base font-semibold mb-8"
              style={{ backgroundColor: `${V}25`, border: `1px solid ${V}60`, color: VL }}>
              🎓 Nền tảng học BrSE hàng đầu Việt Nam
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight" style={{ lineHeight: 1.4 }}>
              Chưa có kinh nghiệm <span style={{ color: V }}>làm BrSE?</span> Bắt đầu từ đây.
            </h1>

            <p className="mt-6 text-xl leading-relaxed max-w-xl" style={{ color: '#d1d5db' }}>
              Nền tảng học BrSE lớn nhất Việt Nam. Từ người mới đến chuyên nghiệp —
              mentor đang làm việc tại Nhật Bản sẽ đồng hành cùng bạn.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <a href="#liên-hệ"
                className="inline-flex items-center justify-center px-10 py-5 rounded-xl text-lg font-bold transition-all hover:scale-105"
                style={{ backgroundColor: V, color: DARK }}>
                🚀 Đăng ký ngay
              </a>
              <a href="#chương-trình-đào-tạo"
                className="inline-flex items-center justify-center px-10 py-5 rounded-xl text-lg font-bold border text-white hover:bg-white/10 transition-all"
                style={{ borderColor: 'rgba(255,255,255,0.3)' }}>
                ⬇ Xem học phí
              </a>
            </div>

            {/* Stat boxes — giống CloudTech */}
            <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
              {[
                { val: `${publishedCourses.length || 10}+`, label: 'Khoá học', sub: 'Liên tục cập nhật' },
                { val: `${instructors.length || 3}+`, label: 'Mentors BrSE', sub: 'Đang làm việc tại Nhật' },
                { val: '90%+', label: 'Tỉ lệ thành công', sub: 'Pass chứng chỉ' },
              ].map((s) => (
                <div key={s.label} className="rounded-xl px-5 py-4 text-center sm:text-left min-w-[110px]"
                  style={{ backgroundColor: `${CARD}cc`, border: `1px solid rgba(255,255,255,0.08)` }}>
                  <div className="text-3xl font-bold text-white">{s.val}</div>
                  <div className="text-base font-medium mt-0.5" style={{ color: VL }}>{s.label}</div>
                  <div className="text-sm mt-0.5" style={{ color: '#9ca3af' }}>{s.sub}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Floating cards — hero visual, 520×520 grid */}
          <div className="flex-1 w-full relative hidden lg:block" style={{ height: 520, maxWidth: 500 }}>

            {/* Background glow */}
            <div className="absolute pointer-events-none" style={{ inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: 260, height: 260, borderRadius: '50%', background: `radial-gradient(circle, ${V}45 0%, transparent 70%)`, filter: 'blur(48px)' }} />
            </div>

            {/* ── CIRCLE LOGO — top-right ── */}
            <div style={{ position: 'absolute', top: -40, right: -320, zIndex: 20, textAlign: 'center' }}>
              <div style={{ position: 'relative', width: 160, height: 160, margin: '0 auto 12px' }}>
                <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: `radial-gradient(circle, ${V}35 0%, transparent 70%)`, filter: 'blur(14px)', opacity: 0.8 }} />
                <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: `2px solid ${V}45` }} />
                <div style={{ position: 'absolute', inset: 10, borderRadius: '50%', border: `1px solid ${V}20` }} />
                <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, ${CARD2} 0%, ${DARK} 100%)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="92" height="70" viewBox="0 0 30 22" fill="none" style={{ color: V }}>
                    <rect x="0" y="16" width="30" height="2.5" rx="1.25" fill="currentColor" />
                    <rect x="7.5" y="4" width="2.5" height="12" rx="1.25" fill="currentColor" />
                    <rect x="20" y="4" width="2.5" height="12" rx="1.25" fill="currentColor" />
                    <path d="M0 10 Q8.75 17 15 16 Q21.25 15 30 10" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                    <line x1="4" y1="11" x2="4" y2="16" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.8" />
                    <line x1="11" y1="14.5" x2="11" y2="16" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.8" />
                    <line x1="19" y1="14.5" x2="19" y2="16" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.8" />
                    <line x1="26" y1="11" x2="26" y2="16" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.8" />
                    <rect x="6" y="3" width="5.5" height="2" rx="1" fill="currentColor" />
                    <rect x="18.5" y="3" width="5.5" height="2" rx="1" fill="currentColor" />
                  </svg>
                </div>
              </div>
              <div style={{ fontWeight: 700, fontSize: 18, color: '#fff' }}><span style={{ color: V }}>BrSE</span> Online</div>
              <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 3 }}>Bridge System Engineer</div>
            </div>

          </div>
        </div>
      </section>

      {/* ── VÌ SAO CHỌN — 4 cards ── */}
      <section className="py-20 px-4" style={{ backgroundColor: LIGHT }}>
        <div className="max-w-6xl mx-auto">
          <p className="text-sm font-bold tracking-widest uppercase mb-3 text-center" style={{ color: V }}>LÝ DO CHỌN CHÚNG TÔI</p>
          <h2 className="text-3xl md:text-5xl font-bold text-center text-gray-900 mb-4">
            BrSE Online giúp bạn thành công tối đa
          </h2>
          <p className="text-center text-gray-500 text-lg mb-12 max-w-xl mx-auto">
            Không chỉ là khoá học online — nội dung xây dựng từ kinh nghiệm thực tế làm BrSE tại Nhật, không phải lý thuyết sách vở.
          </p>
          <div className="grid sm:grid-cols-2 gap-6">
            {whyChoose.map((item) => (
              <div key={item.title} className="bg-white rounded-2xl p-8 shadow-sm border flex gap-5" style={{ borderColor: `${V}20` }}>
                <div className="shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center text-2xl" style={{ backgroundColor: `${V}12` }}>
                  {item.icon}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-xl mb-2">{item.title}</h3>
                  <p className="text-gray-600 text-base leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-12 rounded-2xl p-8 flex flex-wrap justify-center gap-4"
            style={{ background: '#44403c' }}>
            <a href="https://facebook.com/anhtuan.kusa" target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-10 py-4 rounded-xl font-bold text-lg transition-colors hover:opacity-90"
              style={{ background: '#f59e0b', color: '#000' }}>
              💬 Nhắn FB với Mentor
            </a>
            <a href="https://zalo.me/08041454554" target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-10 py-4 rounded-xl font-bold text-lg transition-colors hover:opacity-90"
              style={{ background: '#f59e0b', color: '#000' }}>
              📱 Nhắn Zalo với Mentor
            </a>
          </div>
        </div>
      </section>


      {/* ── FEATURE SECTIONS (split layout, alternating) ── */}
      {features.map((f, i) => (
        <section key={i} className="py-20 px-4" style={{ backgroundColor: f.light ? LIGHT : NAVY }}>
          <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div style={{ order: i % 2 === 0 ? 0 : 1 }}>
              <p className="text-sm font-bold tracking-widest uppercase mb-3" style={{ color: f.light ? V : VL }}>{f.sub}</p>
              <h2 className={`text-4xl font-bold mb-4 ${f.light ? 'text-gray-900' : 'text-white'}`}>{f.icon} {f.title}</h2>
              <p className={`mb-6 text-lg leading-relaxed ${f.light ? 'text-gray-600' : 'text-gray-300'}`}>{f.desc}</p>
              <ul className="space-y-3">
                {f.points.map((p) => (
                  <li key={p} className="flex items-start gap-3">
                    <span className="mt-0.5 shrink-0 font-bold" style={{ color: f.light ? V : VL }}>✓</span>
                    <span className={`text-base ${f.light ? 'text-gray-700' : 'text-gray-200'}`}>{p}</span>
                  </li>
                ))}
              </ul>
              <a href="#chương-trình-đào-tạo" className="mt-8 inline-flex items-center gap-1 text-lg font-semibold hover:underline"
                style={{ color: f.light ? V : VL }}>
                Xem khoá học liên quan →
              </a>
            </div>

            <div style={{ order: i % 2 === 0 ? 1 : 0 }}>
              <div className="rounded-2xl overflow-hidden border"
                style={{ backgroundColor: f.light ? 'white' : CARD, borderColor: f.light ? `${V}20` : 'rgba(255,255,255,0.08)' }}>
                <div className="px-6 py-4 border-b flex items-center gap-3"
                  style={{ borderColor: f.light ? `${V}15` : 'rgba(255,255,255,0.08)', backgroundColor: f.light ? `${V}08` : CARD2 }}>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${V}20` }}>{f.icon}</div>
                  <span className={`font-semibold text-sm ${f.light ? 'text-gray-800' : 'text-white'}`}>{f.title}</span>
                </div>
                <div className="p-6 space-y-3">
                  {f.points.map((p) => (
                    <div key={p} className="flex items-start gap-3 p-3 rounded-xl"
                      style={{ backgroundColor: f.light ? `${V}07` : 'rgba(255,255,255,0.05)' }}>
                      <span className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white mt-0.5"
                        style={{ backgroundColor: V }}>✓</span>
                      <span className={`text-base ${f.light ? 'text-gray-700' : 'text-gray-300'}`}>{p}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      ))}

      {/* ── MENTOR ── */}
      <section id="đội-ngũ-giảng-dạy" className="py-20 px-4" style={{ backgroundColor: LIGHT }}>
        <div className="max-w-6xl mx-auto">
          <p className="text-sm font-bold tracking-widest uppercase mb-3 text-center" style={{ color: V }}>ĐỘI NGŨ GIẢNG DẠY</p>
          <h2 className="text-3xl md:text-5xl font-bold text-center text-gray-900 mb-4">Mentor thực chiến</h2>
          <p className="text-center text-gray-500 text-lg mb-12 max-w-xl mx-auto">
            Tất cả mentor đều đang làm việc trong ngành, có kinh nghiệm thực tế với tỉ lệ học viên thành công lên đến <strong>95%</strong>.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {instructors.map((m, i) => {
              const colors = [V, '#f59e0b', '#3b82f6', '#8b5cf6', '#10b981', '#ef4444'];
              const initial = m.full_name.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase();
              return (
                <div key={m.id} className="bg-white rounded-2xl p-6 shadow-sm border text-center flex flex-col items-center" style={{ borderColor: `${V}20` }}>
                  {m.avatar_url ? (
                    <img src={m.avatar_url.startsWith('/') ? `${BACKEND_BASE}${m.avatar_url}` : m.avatar_url}
                      alt={m.full_name} className="w-20 h-20 rounded-full object-cover mb-4" />
                  ) : (
                    <div className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold text-white mb-4"
                      style={{ backgroundColor: colors[i % colors.length] }}>{initial}</div>
                  )}
                  <h3 className="font-bold text-gray-900 text-xl">{m.full_name}</h3>
                  {m.job_title && <p className="text-base text-gray-500 mt-1">{m.job_title}</p>}
                  {m.location && <p className="text-sm text-gray-400 mt-0.5">📍 {m.location}</p>}
                  {m.years_experience != null && (
                    <div className="mt-3 inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold text-white"
                      style={{ backgroundColor: V }}>💼 {m.years_experience} năm kinh nghiệm</div>
                  )}
                  {m.bio && <p className="mt-3 text-sm text-gray-500 line-clamp-3 leading-relaxed">{m.bio}</p>}
                </div>
              );
            })}
            {instructors.length === 0 && (
              <div className="col-span-3 text-center py-8 text-gray-400">Thông tin mentor sẽ được cập nhật sớm.</div>
            )}
          </div>
        </div>
      </section>

      {/* ── KHOÁ HỌC ── */}
      <section id="chương-trình-đào-tạo" className="py-20 px-4" style={{ backgroundColor: DARK }}>
        <div className="max-w-7xl mx-auto">
          <p className="text-sm font-bold tracking-widest uppercase mb-3 text-center" style={{ color: VL }}>CHƯƠNG TRÌNH ĐÀO TẠO</p>
          <h2 className="text-3xl md:text-5xl font-bold text-center text-white mb-4">Khoá học</h2>
          <p className="text-center text-gray-400 text-lg mb-12 max-w-xl mx-auto">
            {publishedCourses.length > 0
              ? `${publishedCourses.length} khoá học từ cơ bản đến nâng cao — phù hợp với mọi cấp độ.`
              : 'Khoá học sắp ra mắt — hãy liên hệ để đăng ký sớm.'}
          </p>
          {publishedCourses.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {publishedCourses.map((c) => {
                const color = LEVEL_COLORS[c.level] ?? V;
                return (
                  <div key={c.id} className="rounded-2xl overflow-hidden border border-white/10 flex flex-col hover:border-white/20 transition-colors"
                    style={{ backgroundColor: CARD }}>
                    <div className="h-1.5 w-full" style={{ backgroundColor: color }} />
                    <div className="p-6 flex flex-col flex-1">
                      <div className="flex items-center gap-2 mb-3 flex-wrap">
                        <span className="px-2 py-0.5 rounded text-xs font-bold text-white" style={{ backgroundColor: color }}>
                          {LEVEL_LABELS[c.level] ?? c.level}
                        </span>
                        {c.code && (
                          <span className="px-2 py-0.5 rounded text-xs font-mono font-semibold"
                            style={{ backgroundColor: `${V}25`, color: VL }}>{c.code}</span>
                        )}
                        {c.category && <span className="text-xs text-gray-400">{c.category.name}</span>}
                      </div>
                      <a href={`/courses/${c.slug}`} className="font-bold text-white text-lg leading-snug mb-3 hover:underline block">{c.title}</a>
                      <p className="text-base text-gray-400 flex-1 leading-relaxed">{c.short_description ?? ''}</p>
                      <div className="mt-5 flex items-center justify-between">
                        <div className="font-bold text-lg" style={{ color: VL }}>{formatPrice(c.price)}</div>
                        <a href={`/courses/${c.slug}`} className="text-sm font-semibold px-4 py-2 rounded-lg text-white transition-colors"
                          style={{ backgroundColor: CARD2 }}>Xem chi tiết →</a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16 text-gray-500">Chưa có khoá học nào được công bố. Vui lòng liên hệ để biết thêm thông tin.</div>
          )}
        </div>
      </section>

      {/* ── PRICING ── */}
      <section className="py-20 px-4" style={{ backgroundColor: NAVY }}>
        <div className="max-w-5xl mx-auto">
          <p className="text-sm font-bold tracking-widest uppercase mb-3 text-center" style={{ color: VL }}>HỌC PHÍ</p>
          <h2 className="text-3xl md:text-5xl font-bold text-center text-white mb-4">Đa dạng lựa chọn, giá hợp lý nhất</h2>
          <p className="text-center text-gray-400 text-lg mb-12 max-w-lg mx-auto">
            Học thử khoá đơn hoặc mua gói toàn quyền — hoàn tiền 100% trong 7 ngày nếu không hài lòng.
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            {pricingPlans.map((plan) => (
              <div key={plan.name} className="rounded-2xl p-8 border flex flex-col relative"
                style={{ backgroundColor: plan.popular ? V : CARD, borderColor: plan.popular ? V : 'rgba(255,255,255,0.1)' }}>
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-bold bg-yellow-400 text-yellow-900 whitespace-nowrap">
                    🏆 Phổ biến nhất
                  </div>
                )}
                <h3 className="font-bold text-white text-2xl mb-1">{plan.name}</h3>
                <div className="text-4xl font-bold text-white my-3">
                  {plan.price}<span className="text-base font-normal ml-2" style={{ color: 'rgba(255,255,255,0.6)' }}>{plan.unit}</span>
                </div>
                <p className="text-base mb-6" style={{ color: plan.popular ? 'rgba(255,255,255,0.8)' : '#9ca3af' }}>{plan.desc}</p>
                <ul className="space-y-2 mb-8 flex-1">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-base" style={{ color: plan.popular ? 'rgba(255,255,255,0.9)' : '#d1d5db' }}>
                      <span className="shrink-0 mt-0.5" style={{ color: plan.popular ? '#fde68a' : VL }}>✓</span>
                      {feat}
                    </li>
                  ))}
                </ul>
                <a href={plan.href}
                  className="w-full text-center py-3 rounded-xl font-bold transition-all hover:opacity-90"
                  style={{ backgroundColor: plan.popular ? 'white' : V, color: plan.popular ? V : 'white' }}>
                  {plan.cta}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="py-20 px-4" style={{ backgroundColor: LIGHT }}>
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-bold text-center text-gray-900 mb-3">Thành quả thật từ học viên thật</h2>
          <p className="text-center text-gray-500 text-lg mb-12">Kết quả thực tế từ các học viên đã hoàn thành khoá học tại BrSE Online</p>

          {/* Stat cards — CloudTech style */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            {[
              { val: `${publishedCourses.length || 10}+`, label: 'Khoá học', sub: 'Liên tục cập nhật', filled: false },
              { val: '4.8', label: 'Đánh giá trung bình', sub: '★★★★★', filled: false },
              { val: '85%', label: 'Học viên được nhận việc', sub: 'Khảo sát nội bộ', filled: false },
              { val: '90%+', label: 'Tỉ lệ pass chứng chỉ', sub: '※ Khảo sát độc lập', filled: true },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl p-6 text-center shadow-sm"
                style={s.filled
                  ? { backgroundColor: V, color: '#fff' }
                  : { backgroundColor: '#fff', border: `1px solid ${V}20` }}>
                <div className="text-5xl font-bold mb-1" style={s.filled ? { color: '#fff' } : { color: V }}>{s.val}</div>
                <div className="text-base font-semibold mb-1" style={s.filled ? { color: '#fff' } : { color: '#111827' }}>{s.label}</div>
                <div className="text-sm" style={s.filled ? { color: 'rgba(255,255,255,0.8)' } : { color: V }}>{s.sub}</div>
              </div>
            ))}
          </div>

          {/* Testimonial cards 2×2 — CloudTech style */}
          <div className="grid md:grid-cols-2 gap-5">
            {[
              {
                name: 'A.T.T', role: 'Developer → BrSE', plan: 'Gói 3 khoá',
                title: 'Pass phỏng vấn BrSE sau 3 tháng học',
                quote: 'Sau 3 tháng học, tôi tự tin ứng tuyển vị trí BrSE và pass được vòng phỏng vấn kỹ thuật. Template tài liệu học được dùng ngay trong dự án thật. Không ngờ kiến thức lại thực chiến đến vậy.',
                tags: ['Gói 3 khoá', 'Pass phỏng vấn'],
              },
              {
                name: 'N.H.P', role: 'BrSE mới 1 năm', plan: 'Khoá đơn lẻ',
                title: 'Viết 要件定義 đúng chuẩn Nhật ngay lần đầu',
                quote: 'Trước đây viết 要件定義 rất mơ hồ vì chưa biết chuẩn Nhật. Sau khoá học tôi có template rõ ràng, khách hàng Nhật không còn phải sửa nhiều nữa. Tiết kiệm rất nhiều thời gian cho cả hai bên.',
                tags: ['Khoá đơn lẻ', 'Tài liệu chuẩn Nhật'],
              },
              {
                name: 'M.Q.D', role: 'IT Engineer → BrSE', plan: 'Toàn quyền truy cập',
                title: 'Mentor hỗ trợ tận tình, không học một mình',
                quote: 'Mentor phản hồi rất nhanh — câu hỏi kỹ thuật thường được giải đáp trong vài tiếng. Không cảm giác học một mình. Đây là điểm tôi thấy BrSE Online vượt trội so với các nền tảng khác.',
                tags: ['Toàn quyền truy cập', 'Mentor 24/7'],
              },
              {
                name: 'T.V.H', role: 'Fresher → Junior BrSE', plan: 'Khoá đơn lẻ',
                title: 'Từ fresher đến Junior BrSE trong 6 tháng',
                quote: 'Mới ra trường, tôi không biết BrSE cần gì. Sau khi học xong khoá V-Model và tài liệu yêu cầu, tôi xin được việc tại công ty offshoring Nhật-Việt. Chương trình học rất phù hợp với người mới.',
                tags: ['Khoá đơn lẻ', 'Fresher thành công'],
              },
            ].map((t) => (
              <div key={t.name} className="bg-white rounded-2xl p-6 shadow-sm flex flex-col"
                style={{ border: `1.5px solid ${V}30` }}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
                    style={{ backgroundColor: V }}>{t.name.slice(0, 1)}</div>
                  <div>
                    <div className="font-bold text-gray-900 text-sm">{t.name} <span className="text-gray-400 font-normal">｜ {t.title}</span></div>
                    <div className="text-xs text-gray-400 mt-0.5">{t.role}</div>
                  </div>
                </div>
                <p className="text-gray-600 text-base leading-relaxed flex-1">
                  「{t.quote.slice(0, 120)}…」
                </p>
                <div className="mt-4 flex items-center gap-2 flex-wrap">
                  {t.tags.map((tag) => (
                    <span key={tag} className="text-xs px-2.5 py-1 rounded-full font-medium"
                      style={{ backgroundColor: `${V}15`, color: V }}>{tag}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="py-20 px-4 text-white"
        style={{ background: `linear-gradient(135deg, ${DARK} 0%, #78350f 50%, ${V} 100%)` }}>
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-5xl font-bold mb-4">Sẵn sàng bắt đầu hành trình BrSE?</h2>
          <p className="text-violet-200 text-xl mb-8">
            Đăng ký tài khoản, xem bài học đầu tiên ngay hôm nay.<br />
            Tương lai BrSE của bạn bắt đầu từ đây.
          </p>
          <div className="flex flex-col items-center gap-4 mb-4">
            <a href="#liên-hệ"
              className="inline-flex items-center justify-center px-10 py-4 rounded-xl font-bold text-lg bg-white transition-all hover:scale-105"
              style={{ color: V }}>
              🚀 Đăng ký ngay — miễn phí
            </a>
            <div className="flex gap-4">
              <a href="https://facebook.com/anhtuan.kusa" target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-8 py-4 rounded-xl font-bold text-lg transition-all hover:scale-105"
                style={{ background: '#f59e0b', color: '#000' }}>
                💬 Nhắn FB với Mentor
              </a>
              <a href="https://zalo.me/08041454554" target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-8 py-4 rounded-xl font-bold text-lg transition-all hover:scale-105"
                style={{ background: '#f59e0b', color: '#000' }}>
                📱 Nhắn Zalo với Mentor
              </a>
            </div>
          </div>
        </div>
      </section>



    </div>
  );
}

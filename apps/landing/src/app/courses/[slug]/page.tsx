import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/v1';
const BACKEND_BASE = API_URL.replace(/\/v1$/, '');
const DARK = '#1c1917';   // stone-900
const NAVY = '#292524';   // stone-800
const CARD = '#44403c';   // stone-700
const CARD2 = '#57534e';  // stone-600
const ACCENT = '#f59e0b'; // amber-500
const ACCENTL = '#fde68a'; // amber-200
const LIGHT = '#fffbeb';  // amber-50

interface Lesson {
  id: string; title: string; lesson_type: string;
  duration_seconds: number | null; is_preview: boolean; video_url: string | null;
}
interface Section { id: string; title: string; sort_order: number; lessons: Lesson[]; }
interface CourseDetail {
  id: string; title: string; slug: string; code: string | null;
  description: string | null; thumbnail_url: string | null;
  price: number; currency: string; level: string | null;
  enrollment_count: number; total_lessons: number; total_duration_seconds: number;
  category: { id: string; name: string; slug: string } | null;
  instructor: {
    id: string; full_name: string; avatar_url: string | null; bio: string | null;
    job_title?: string | null; years_experience?: number | null;
  };
  sections: Section[];
}

async function getCourse(slug: string): Promise<CourseDetail | null> {
  try {
    const res = await fetch(`${API_URL}/courses/${slug}`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data ?? null;
  } catch { return null; }
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const course = await getCourse(params.slug);
  if (!course) return { title: 'Khoá học không tồn tại' };
  return { title: course.title, description: course.description ?? undefined };
}

function fmtDuration(secs: number) {
  const h = Math.floor(secs / 3600), m = Math.floor((secs % 3600) / 60);
  if (h > 0) return `${h}h${m > 0 ? ` ${m}p` : ''}`;
  return `${m} phút`;
}

function fmtPrice(price: number, currency: string) {
  if (price === 0) return 'Liên hệ';
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency', currency: currency === 'JPY' ? 'JPY' : 'VND', maximumFractionDigits: 0,
  }).format(price);
}

function LevelBadge({ level }: { level: string | null }) {
  const map: Record<string, { label: string; color: string }> = {
    BEGINNER: { label: 'Cơ bản', color: '#22c55e' },
    INTERMEDIATE: { label: 'Trung cấp', color: '#f59e0b' },
    ADVANCED: { label: 'Nâng cao', color: '#ef4444' },
  };
  const m = map[level ?? ''] ?? { label: level ?? '', color: '#6b7280' };
  return (
    <span style={{ background: m.color + '22', color: m.color, border: `1px solid ${m.color}44`, borderRadius: '6px', padding: '2px 10px', fontSize: '12px', fontWeight: 600 }}>
      {m.label}
    </span>
  );
}

export default async function CourseDetailPage({ params }: { params: { slug: string } }) {
  const course = await getCourse(params.slug);
  if (!course) notFound();

  const avatarSrc = course.instructor.avatar_url
    ? course.instructor.avatar_url.startsWith('/')
      ? `${BACKEND_BASE}${course.instructor.avatar_url}`
      : course.instructor.avatar_url
    : null;

  const totalLessons = course.sections.reduce((s, sec) => s + sec.lessons.length, 0);

  return (
    <div style={{ background: LIGHT, minHeight: '100vh', color: '#1c1917' }}>

      {/* HERO */}
      <div style={{ background: `linear-gradient(135deg, ${DARK} 0%, ${NAVY} 100%)`, borderBottom: `1px solid rgba(255,255,255,0.08)` }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '48px 24px 40px' }}>
          <div style={{ marginBottom: '20px', fontSize: '15px', color: '#a8a29e' }}>
            <Link href="/" style={{ color: '#a8a29e', textDecoration: 'none' }}>Trang chủ</Link>
            <span style={{ margin: '0 8px' }}>›</span>
            {course.category && <><span>{course.category.name}</span><span style={{ margin: '0 8px' }}>›</span></>}
            <span style={{ color: ACCENTL }}>{course.title}</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', gap: '40px', alignItems: 'start' }}>
            <div>
              {course.code && (
                <div style={{ fontFamily: 'monospace', fontSize: '15px', color: ACCENTL, marginBottom: '10px', letterSpacing: '0.05em' }}>{course.code}</div>
              )}
              <h1 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 800, lineHeight: 1.3, marginBottom: '16px', color: '#fff' }}>{course.title}</h1>
              {course.description && (
                <p style={{ color: '#d6d3d1', fontSize: '17px', lineHeight: 1.7, maxWidth: '580px', marginBottom: '20px' }}>{course.description}</p>
              )}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                {course.level && <LevelBadge level={course.level} />}
                {course.category && (
                  <span style={{ background: `${ACCENT}25`, color: ACCENTL, borderRadius: '6px', padding: '2px 10px', fontSize: '14px', fontWeight: 600 }}>{course.category.name}</span>
                )}
                {course.enrollment_count > 0 && (
                  <span style={{ color: '#a8a29e', fontSize: '15px' }}>👥 {course.enrollment_count} học viên</span>
                )}
              </div>
            </div>

            {/* Price card */}
            <div style={{ background: CARD, border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '24px', textAlign: 'center' }}>
              <div style={{ fontSize: '30px', fontWeight: 800, color: ACCENT, marginBottom: '4px' }}>{fmtPrice(course.price, course.currency)}</div>
              {course.price > 0 && <div style={{ fontSize: '14px', color: '#a8a29e', marginBottom: '16px' }}>Một lần · Trọn đời</div>}
              <a href="#dang-ky" style={{ display: 'block', padding: '14px', borderRadius: '10px', background: ACCENT, color: DARK, fontWeight: 700, fontSize: '16px', textDecoration: 'none', marginBottom: '10px' }}>
                Đăng ký ngay →
              </a>
              <a href="https://facebook.com/anhtuan.kusa" target="_blank" rel="noopener noreferrer"
                style={{ display: 'block', padding: '12px', borderRadius: '10px', border: `1px solid ${ACCENT}55`, color: ACCENTL, fontWeight: 600, fontSize: '15px', textDecoration: 'none' }}>
                Tư vấn miễn phí
              </a>
              <div style={{ marginTop: '16px', fontSize: '14px', color: '#a8a29e', lineHeight: 1.8, textAlign: 'left' }}>
                ✓ Học mọi lúc, mọi nơi<br />
                ✓ Tài liệu đính kèm<br />
                ✓ Hỗ trợ từ Mentor
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* STATS BAR */}
      <div style={{ background: NAVY, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '14px 24px', display: 'flex', gap: '28px', flexWrap: 'wrap' }}>
          {[
            { icon: '📚', text: `${totalLessons} bài học` },
            { icon: '⏱', text: fmtDuration(course.total_duration_seconds) },
            { icon: '🎓', text: course.level === 'BEGINNER' ? 'Cơ bản' : course.level === 'INTERMEDIATE' ? 'Trung cấp' : 'Nâng cao' },
            { icon: '🌐', text: 'Nhật + Việt' },
            { icon: '♾', text: 'Trọn đời' },
          ].map(({ icon, text }) => (
            <div key={text} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '15px', color: '#d6d3d1' }}>
              <span>{icon}</span><span>{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* MAIN */}
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 24px', display: 'grid', gridTemplateColumns: '1fr 300px', gap: '40px' }}>
        <div>
          {/* What you learn */}
          <section style={{ marginBottom: '36px', background: '#fff', borderRadius: '16px', border: `1px solid ${ACCENT}20`, padding: '24px' }}>
            <h2 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '16px', color: DARK }}>Bạn sẽ học được gì?</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              {[
                'Quy trình V-Model trong dự án IT Nhật Bản',
                'Viết tài liệu yêu cầu, thiết kế chuẩn Nhật',
                'Giao tiếp kỹ thuật Nhật-Việt hiệu quả',
                'Chuẩn bị và PASS chứng chỉ BrSE',
                'Quản lý tiến độ và rủi ro dự án',
                'Làm việc với team offshore và onsite Nhật',
              ].map((item) => (
                <div key={item} style={{ display: 'flex', gap: '8px', fontSize: '15px', color: '#44403c' }}>
                  <span style={{ color: ACCENT, flexShrink: 0, fontWeight: 700 }}>✓</span><span>{item}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Curriculum */}
          <section style={{ marginBottom: '36px' }}>
            <h2 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '16px', color: DARK }}>Nội dung khoá học</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {course.sections.map((sec, si) => (
                <details key={sec.id} open={si === 0} style={{ background: '#fff', borderRadius: '12px', border: `1px solid ${ACCENT}20`, overflow: 'hidden' }}>
                  <summary style={{ padding: '14px 20px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', listStyle: 'none', backgroundColor: si === 0 ? `${ACCENT}08` : 'transparent' }}>
                    <div style={{ fontWeight: 600, fontSize: '16px', color: DARK }}>
                      <span style={{ color: '#a8a29e', marginRight: '8px', fontSize: '14px' }}>Phần {si + 1} —</span>{sec.title}
                    </div>
                    <span style={{ color: '#a8a29e', fontSize: '14px', flexShrink: 0, marginLeft: '12px' }}>{sec.lessons.length} bài</span>
                  </summary>
                  <div style={{ borderTop: `1px solid ${ACCENT}15` }}>
                    {sec.lessons.map((lesson, li) => (
                      <div key={lesson.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '11px 20px', borderBottom: li < sec.lessons.length - 1 ? `1px solid ${ACCENT}10` : 'none' }}>
                        <span style={{ fontSize: '15px', flexShrink: 0, color: lesson.lesson_type === 'VIDEO' ? ACCENT : '#92400e' }}>
                          {lesson.lesson_type === 'VIDEO' ? '▶' : lesson.lesson_type === 'QUIZ' ? '📝' : '📄'}
                        </span>
                        <span style={{ fontSize: '15px', color: '#44403c', flex: 1 }}>{lesson.title}</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                          {lesson.is_preview && (
                            <span style={{ fontSize: '13px', color: ACCENT, border: `1px solid ${ACCENT}55`, borderRadius: '4px', padding: '1px 6px' }}>Xem thử</span>
                          )}
                          {lesson.duration_seconds != null && (
                            <span style={{ fontSize: '14px', color: '#a8a29e' }}>{fmtDuration(lesson.duration_seconds)}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          </section>

          {/* Requirements */}
          <section style={{ background: '#fff', borderRadius: '16px', border: `1px solid ${ACCENT}20`, padding: '24px' }}>
            <h2 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '14px', color: DARK }}>Yêu cầu đầu vào</h2>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[
                'Có kiến thức cơ bản về CNTT hoặc làm việc trong ngành IT',
                'Tiếng Nhật N4 trở lên (N3 để tối ưu hiệu quả học)',
                'Có laptop và kết nối internet ổn định',
              ].map((req) => (
                <li key={req} style={{ display: 'flex', gap: '8px', fontSize: '15px', color: '#57534e' }}>
                  <span style={{ color: ACCENT, flexShrink: 0, fontWeight: 700 }}>→</span><span>{req}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* RIGHT — Instructor sticky */}
        <div>
          <div style={{ background: '#fff', borderRadius: '16px', border: `1px solid ${ACCENT}20`, padding: '24px', position: 'sticky', top: '96px' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#a8a29e', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '14px' }}>Giảng viên</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
              {avatarSrc
                ? <img src={avatarSrc} alt={course.instructor.full_name} style={{ width: '52px', height: '52px', borderRadius: '50%', objectFit: 'cover', border: `2px solid ${ACCENT}40` }} />
                : <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: `linear-gradient(135deg, ${ACCENT}, #92400e)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 700, color: '#fff' }}>
                    {course.instructor.full_name.charAt(0)}
                  </div>
              }
              <div>
                <div style={{ fontWeight: 700, fontSize: '17px', color: DARK }}>{course.instructor.full_name}</div>
                {course.instructor.job_title && <div style={{ fontSize: '14px', color: ACCENT }}>{course.instructor.job_title}</div>}
                {course.instructor.years_experience && <div style={{ fontSize: '13px', color: '#a8a29e' }}>{course.instructor.years_experience} năm kinh nghiệm</div>}
              </div>
            </div>
            {course.instructor.bio && (
              <p style={{ fontSize: '15px', color: '#57534e', lineHeight: 1.6, marginBottom: '14px' }}>{course.instructor.bio}</p>
            )}
            <a href="https://facebook.com/anhtuan.kusa" target="_blank" rel="noopener noreferrer"
              style={{ display: 'block', textAlign: 'center', padding: '10px', borderRadius: '8px', border: `1px solid ${ACCENT}40`, color: ACCENT, fontSize: '15px', textDecoration: 'none', fontWeight: 600 }}>
              Xem hồ sơ →
            </a>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div id="dang-ky" style={{ background: `linear-gradient(135deg, ${DARK} 0%, #78350f 50%, ${ACCENT} 100%)`, padding: '48px 24px', textAlign: 'center' }}>
        <div style={{ maxWidth: '520px', margin: '0 auto' }}>
          <div style={{ fontSize: '14px', color: ACCENTL, fontWeight: 700, letterSpacing: '0.1em', marginBottom: '12px' }}>SẴN SÀNG BẮT ĐẦU?</div>
          <h2 style={{ fontSize: '32px', fontWeight: 800, marginBottom: '12px', color: '#fff' }}>Đăng ký khoá học ngay hôm nay</h2>
          <p style={{ color: '#d6d3d1', fontSize: '16px', marginBottom: '28px', lineHeight: 1.6 }}>
            Liên hệ trực tiếp để được tư vấn lộ trình học và giữ chỗ trước khi khai giảng.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="mailto:tuanpham.pes@gmail.com"
              style={{ padding: '14px 32px', borderRadius: '10px', background: ACCENT, color: DARK, fontWeight: 700, fontSize: '16px', textDecoration: 'none' }}>
              📧 Email ngay
            </a>
            <a href="https://facebook.com/anhtuan.kusa" target="_blank" rel="noopener noreferrer"
              style={{ padding: '14px 32px', borderRadius: '10px', border: `1px solid ${ACCENTL}55`, color: ACCENTL, fontWeight: 700, fontSize: '16px', textDecoration: 'none' }}>
              💬 Nhắn Facebook
            </a>
          </div>
        </div>
      </div>

    </div>
  );
}
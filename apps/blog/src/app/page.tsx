import type { Metadata } from 'next';
import Image from 'next/image';
import { getBlogPosts, getFeaturedPosts, getTags } from '@/lib/api';
import type { BlogPost, TagCount } from '@/lib/api';

export const metadata: Metadata = {
  title: 'Trang chủ',
  description: 'Bài viết mới nhất về BrSE và IT từ cộng đồng LMS.',
};

// ─── Utilities ───────────────────────────────────────────────────────────────────

function formatDate(dateStr: string | null) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}

// ─── Tags horizontal scroll bar ──────────────────────────────────────────────────

function TagsScrollBar({ tags, activeTag }: { tags: TagCount[]; activeTag?: string }) {
  return (
    <div className="bg-white border-b border-gray-200 sticky top-20 z-40">
      <div className="max-w-screen-xl mx-auto px-4">
        <div className="flex items-center gap-2 py-3 overflow-x-auto no-scrollbar">
          <a
            href="/"
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap transition-colors shrink-0 ${
              !activeTag
                ? 'bg-primary-500 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Tất cả
          </a>
          {tags.map((t) => (
            <a
              key={t.tag}
              href={`/?tag=${encodeURIComponent(t.tag)}`}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap transition-colors shrink-0 ${
                activeTag === t.tag
                  ? 'bg-primary-500 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <span>{t.tag}</span>
              <span className={`text-xs ${activeTag === t.tag ? 'text-primary-100' : 'text-gray-400'}`}>{t.count}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Post thumbnail ───────────────────────────────────────────────────────────────

function PostThumbnail({ url, title, priority = false }: { url: string | null; title: string; priority?: boolean }) {
  if (url) {
    return (
      <div className="relative aspect-video bg-gray-100 overflow-hidden">
        <Image src={url} alt={title} fill priority={priority} className="object-cover" sizes="(max-width: 768px) 100vw, 400px"/>
      </div>
    );
  }
  // Gradient placeholder
  const idx = title.charCodeAt(0) % 5;
  const gradients = [
    'from-blue-600 to-cyan-500',
    'from-violet-600 to-purple-500',
    'from-emerald-600 to-teal-500',
    'from-orange-500 to-amber-400',
    'from-rose-600 to-pink-500',
  ];
  return (
    <div className={`aspect-video bg-gradient-to-br ${gradients[idx]} flex items-center justify-center p-4`}>
      <span className="text-white text-opacity-90 text-sm font-semibold text-center line-clamp-3 leading-snug">{title}</span>
    </div>
  );
}

// ─── Section header (NEWS style) ─────────────────────────────────────────────────

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="section-news">
      <span className="section-news-title">{title}</span>
      {subtitle && <span className="section-news-subtitle">{subtitle}</span>}
    </div>
  );
}

// ─── Clock icon ───────────────────────────────────────────────────────────────────

function ClockIcon() {
  return (
    <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="9" strokeWidth={1.5}/>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 7v5l3 3"/>
    </svg>
  );
}

// ─── Post card ────────────────────────────────────────────────────────────────────

function PostCard({ post, priority = false }: { post: BlogPost; priority?: boolean }) {
  const primaryTag = post.tags[0];
  return (
    <article className="card flex flex-col">
      {/* Thumbnail with tag badge overlay */}
      <a href={`/${post.slug}`} className="block relative overflow-hidden">
        <PostThumbnail url={post.thumbnail_url} title={post.title} priority={priority}/>
        {primaryTag && (
          <span className="absolute top-2 right-2 text-white text-[11px] font-bold px-2 py-0.5 rounded" style={{ backgroundColor: '#d97706' }}>
            {primaryTag}
          </span>
        )}
      </a>

      <div className="p-4 flex flex-col gap-2 flex-1">
        {/* Date */}
        <div className="flex items-center gap-1 text-xs text-gray-400">
          <ClockIcon />
          <span>{formatDate(post.published_at ?? post.created_at)}</span>
        </div>
        {/* Title */}
        <h2 className="font-bold text-gray-900 leading-snug text-[15px] hover:text-primary-600 line-clamp-2">
          <a href={`/${post.slug}`}>{post.title}</a>
        </h2>
        {/* Excerpt */}
        {post.excerpt && (
          <p className="text-sm text-gray-500 leading-relaxed line-clamp-3 flex-1">{post.excerpt}</p>
        )}
      </div>
    </article>
  );
}

// ─── Course sidebar ───────────────────────────────────────────────────────────────

const LANDING_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3001';

const FEATURED_COURSES = [
  {
    slug: 'api-design-va-rest',
    code: 'BRS-API-01',
    title: 'API Design và REST',
    desc: 'Thiết kế RESTful API chuẩn: endpoint naming, request/response, versioning, authentication.',
    price: '3.680.000 ₫',
    level: 'Trung cấp',
    gradient: 'from-amber-500 to-orange-400',
    icon: '🔌',
  },
  {
    slug: 'database-design',
    code: 'BRS-DB-01',
    title: 'Database Design',
    desc: 'Thiết kế database chuẩn: ER diagram, normalization, indexing, query optimization.',
    price: '3.680.000 ₫',
    level: 'Trung cấp',
    gradient: 'from-stone-700 to-stone-900',
    icon: '🗄️',
  },
  {
    slug: 'clean-code-va-code-review',
    code: 'BRS-DEV-02',
    title: 'Clean Code và Code Review',
    desc: 'Viết code sạch, dễ maintain. Quy trình code review hiệu quả trong team Nhật-Việt.',
    price: '3.680.000 ₫',
    level: 'Trung cấp',
    gradient: 'from-amber-700 to-stone-800',
    icon: '✨',
  },
];

function CourseSidebar() {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="section-label mb-0">Khoá học nổi bật</p>
        <a href={`${LANDING_URL}#chương-trình-đào-tạo`}
           className="text-xs font-medium hover:underline" style={{ color: '#d97706' }}>
          Xem tất cả →
        </a>
      </div>
      <div className="flex flex-col gap-4">
        {FEATURED_COURSES.map((c) => (
          <a key={c.slug} href={`${LANDING_URL}/courses/${c.slug}`}
             className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow block group">
            {/* Banner */}
            <div className={`h-24 bg-gradient-to-br ${c.gradient} flex items-center justify-center relative`}>
              <span className="text-4xl">{c.icon}</span>
              <span className="absolute top-2 left-2 text-[10px] font-bold text-white/80 font-mono">{c.code}</span>
              <span className="absolute top-2 right-2 text-[10px] font-semibold px-1.5 py-0.5 rounded text-white"
                    style={{ backgroundColor: 'rgba(0,0,0,0.3)' }}>{c.level}</span>
            </div>
            {/* Body */}
            <div className="p-3">
              <p className="text-sm font-bold text-gray-900 group-hover:text-amber-600 transition-colors mb-1 leading-snug">
                {c.title}
              </p>
              <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{c.desc}</p>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-xs font-bold" style={{ color: '#d97706' }}>{c.price}</span>
                <span className="text-[10px] text-gray-400 font-medium group-hover:text-amber-600 transition-colors">
                  Xem chi tiết →
                </span>
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}

// ─── Footer tag cloud ─────────────────────────────────────────────────────────────

function FooterTagCloud({ tags }: { tags: TagCount[] }) {
  return (
    <div className="mt-14 pt-8 border-t border-gray-200">
      <p className="section-label">Tất cả Tags</p>
      <div className="flex flex-wrap gap-2">
        {tags.map((t) => (
          <a key={t.tag} href={`/?tag=${encodeURIComponent(t.tag)}`}
             className="text-sm text-gray-500 hover:text-primary-600 transition-colors">
            {t.tag} <span className="text-gray-300 text-xs">({t.count})</span>
          </a>
        ))}
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────────

interface PageProps {
  searchParams: { page?: string; tag?: string };
}

export default async function BlogHomePage({ searchParams }: PageProps) {
  const page      = Math.max(1, Number(searchParams?.page ?? 1));
  const activeTag = searchParams?.tag;

  const [{ posts, meta }, featured, tags] = await Promise.all([
    getBlogPosts(page, { tag: activeTag }),
    (!activeTag && page === 1) ? getFeaturedPosts() : Promise.resolve([]),
    getTags(),
  ]);

  const totalPages = Math.ceil(meta.total / meta.limit);

  return (
    <>
      {/* Tags scroll bar — sticky below header */}
      <TagsScrollBar tags={tags} activeTag={activeTag} />

      <div className="max-w-screen-xl mx-auto px-4 py-8">
        <div className="flex gap-8 items-start">

          {/* ── Main content ── */}
          <div className="flex-1 min-w-0">

            {/* Featured section */}
            {featured.length > 0 && (
              <section className="mb-10">
                <SectionHeader title="FEATURED" subtitle="Bài nổi bật" />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {featured.map((p, i) => <PostCard key={p.id} post={p} priority={i < 3}/>)}
                </div>
              </section>
            )}

            {/* Latest posts section */}
            <section>
              <div className="flex items-center justify-between">
                <SectionHeader
                  title="NEWS"
                  subtitle={activeTag ? `Tag: ${activeTag}` : '新着記事'}
                />
                {activeTag && (
                  <a href="/" className="text-xs text-gray-400 hover:text-gray-700 transition-colors mb-6">× Bỏ filter</a>
                )}
              </div>

              {posts.length === 0 ? (
                <div className="text-center py-20 text-gray-400">
                  <p className="text-5xl mb-4">📭</p>
                  <p className="text-sm">Không có bài viết nào{activeTag ? ` với tag "${activeTag}"` : ''}.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {posts.map((p) => <PostCard key={p.id} post={p}/>)}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-3 mt-10">
                  {page > 1 && (
                    <a href={`/?page=${page - 1}${activeTag ? `&tag=${encodeURIComponent(activeTag)}` : ''}`}
                       className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-sm hover:bg-gray-50 transition-colors">
                      ← Trang trước
                    </a>
                  )}
                  <span className="text-sm text-gray-500">Trang {page} / {totalPages}</span>
                  {page < totalPages && (
                    <a href={`/?page=${page + 1}${activeTag ? `&tag=${encodeURIComponent(activeTag)}` : ''}`}
                       className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-sm hover:bg-gray-50 transition-colors">
                      Trang tiếp →
                    </a>
                  )}
                </div>
              )}
            </section>

            {/* Footer tag cloud */}
            <FooterTagCloud tags={tags} />
          </div>

          {/* ── Right sidebar ── */}
          <aside className="hidden xl:block w-72 shrink-0">
            <CourseSidebar />
          </aside>

        </div>
      </div>
    </>
  );
}

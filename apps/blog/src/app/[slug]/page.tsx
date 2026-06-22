import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getBlogPost, getTags } from '@/lib/api';

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getBlogPost(params.slug);
  if (!post) return { title: 'Không tìm thấy bài viết' };
  return {
    title: post.title,
    description: post.excerpt ?? post.title,
    openGraph: {
      title: post.title,
      description: post.excerpt ?? '',
      type: 'article',
      publishedTime: post.published_at ?? undefined,
      images: post.thumbnail_url ? [{ url: post.thumbnail_url }] : [],
    },
  };
}

function formatDate(dateStr: string | null) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('vi-VN', { day: 'numeric', month: 'long', year: 'numeric' });
}

function initials(name: string) {
  return name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
}

export default async function BlogPostPage({ params }: Props) {
  const post = await getBlogPost(params.slug);
  if (!post) notFound();

  return (
    <div className="max-w-screen-xl mx-auto px-4 py-10">
      <div className="flex gap-10 items-start">

        {/* ── Article ── */}
        <article className="flex-1 min-w-0 bg-white rounded-2xl border border-gray-100 overflow-hidden">
          {/* Hero thumbnail */}
          {post.thumbnail_url ? (
            <div className="relative aspect-video bg-gray-100">
              <Image src={post.thumbnail_url} alt={post.title} fill priority
                     className="object-cover" sizes="(max-width: 1280px) 100vw, 900px"/>
            </div>
          ) : (
            <div className="aspect-video bg-gradient-to-br from-primary-500 to-teal-400 flex items-center justify-center p-8">
              <span className="text-white text-2xl font-bold text-center line-clamp-3">{post.title}</span>
            </div>
          )}

          <div className="p-8">
            <a href="/" className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-700 mb-6 transition-colors">
              ← Tất cả bài viết
            </a>

            {/* Featured badge */}
            {post.is_featured && (
              <div className="mb-3">
                <span className="bg-primary-500 text-white text-xs font-semibold px-3 py-1 rounded-full">★ Nổi bật</span>
              </div>
            )}

            {/* Tags */}
            {post.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-4">
                {post.tags.map((tag) => (
                  <a key={tag} href={`/?tag=${encodeURIComponent(tag)}`} className="tag-pill">{tag}</a>
                ))}
              </div>
            )}

            {/* Title */}
            <h1 className="text-3xl font-bold text-gray-900 leading-tight mb-6">{post.title}</h1>

            {/* Author row */}
            {post.author && (
              <div className="flex items-center gap-3 mb-8 pb-8 border-b border-gray-100">
                {post.author.avatar_url ? (
                  <Image src={post.author.avatar_url} alt={post.author.full_name}
                         width={40} height={40} className="rounded-full object-cover shrink-0"/>
                ) : (
                  <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 text-sm font-bold flex items-center justify-center shrink-0">
                    {initials(post.author.full_name)}
                  </div>
                )}
                <div>
                  <p className="text-sm font-semibold text-gray-800">{post.author.full_name}</p>
                  <time className="text-xs text-gray-400" dateTime={post.published_at ?? post.created_at}>
                    {formatDate(post.published_at ?? post.created_at)}
                  </time>
                </div>
              </div>
            )}

            {/* Excerpt */}
            {post.excerpt && (
              <p className="text-lg text-gray-500 leading-relaxed border-l-4 border-primary-400 pl-5 mb-8 italic">
                {post.excerpt}
              </p>
            )}

            {/* Content */}
            <div
              className="prose prose-gray max-w-none
                prose-headings:font-bold prose-headings:text-gray-900
                prose-a:text-primary-600 prose-a:no-underline hover:prose-a:underline
                prose-code:bg-gray-100 prose-code:px-1.5 prose-code:rounded prose-code:text-sm prose-code:font-mono
                prose-pre:bg-gray-900 prose-pre:text-gray-100 prose-pre:rounded-xl
                prose-blockquote:border-primary-400 prose-blockquote:text-gray-600
                prose-img:rounded-xl prose-img:shadow-md"
              dangerouslySetInnerHTML={{ __html: post.content.replace(/\n/g, '<br/>') }}
            />

            {/* Footer */}
            <div className="mt-12 pt-8 border-t border-gray-100">
              <a href="/" className="inline-flex items-center gap-2 text-sm font-medium text-primary-600 hover:underline">
                ← Xem tất cả bài viết
              </a>
            </div>
          </div>
        </article>

        {/* ── Sidebar ── */}
        <aside className="hidden lg:flex flex-col gap-5 w-72 shrink-0 sticky top-24">
          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <p className="section-label">Tags bài viết</p>
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <a key={tag} href={`/?tag=${encodeURIComponent(tag)}`} className="tag-pill">{tag}</a>
                ))}
              </div>
            </div>
          )}

          {/* Sponsors */}
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <p className="section-label">Tài Trợ</p>
            <div className="flex flex-col gap-3 text-sm">
              <a href="/" className="flex items-center gap-2 text-gray-700 hover:text-primary-600 transition-colors">
                <span>🏆</span><span>AWS Voucher 100% — SAA, DVA, SOA</span>
              </a>
              <a href="/" className="flex items-center gap-2 text-gray-700 hover:text-primary-600 transition-colors">
                <span>🎓</span><span>Học AWS cùng LMS — Cam kết PASS</span>
              </a>
              <a href="/" className="flex items-center gap-2 text-gray-700 hover:text-primary-600 transition-colors">
                <span>📝</span><span>Đề luyện thi — Sát thực tế</span>
              </a>
            </div>
          </div>
        </aside>

      </div>
    </div>
  );
}

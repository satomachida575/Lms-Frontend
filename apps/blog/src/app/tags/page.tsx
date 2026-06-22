import type { Metadata } from 'next';
import { getTags } from '@/lib/api';

export const metadata: Metadata = {
  title: 'Tất cả Tags',
  description: 'Danh sách tất cả tags trong LMS Blog.',
};

export default async function TagsPage() {
  const tags = await getTags().catch(() => []);

  return (
    <div className="max-w-screen-xl mx-auto px-4 py-10">
      <a href="/" className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-700 mb-8 transition-colors">
        ← Trang chủ
      </a>

      <div className="flex items-baseline gap-3 mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Tất cả Tags</h1>
        <span className="text-gray-400 text-sm">({tags.length} tags)</span>
      </div>

      {tags.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-5xl mb-4">🏷️</p>
          <p>Chưa có tags nào.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {tags.map((t) => (
            <a
              key={t.tag}
              href={`/?tag=${encodeURIComponent(t.tag)}`}
              className="flex items-center justify-between bg-white border border-gray-200 rounded-xl px-4 py-3
                hover:border-primary-400 hover:shadow-sm transition-all group"
            >
              <span className="text-sm font-medium text-gray-800 group-hover:text-primary-600 transition-colors truncate">
                {t.tag}
              </span>
              <span className="ml-2 text-xs font-bold text-gray-400 bg-gray-100 group-hover:bg-primary-50 group-hover:text-primary-600 rounded-full px-2 py-0.5 shrink-0 transition-colors">
                {t.count}
              </span>
            </a>
          ))}
        </div>
      )}

      {/* Tag cloud footer */}
      {tags.length > 0 && (
        <div className="mt-12 pt-8 border-t border-gray-200">
          <p className="section-label">Tất cả Tags</p>
          <div className="flex flex-wrap gap-3">
            {tags.map((t) => (
              <a key={t.tag} href={`/?tag=${encodeURIComponent(t.tag)}`}
                 className="text-sm text-gray-500 hover:text-primary-600 transition-colors">
                {t.tag} <span className="text-gray-300 text-xs">({t.count})</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

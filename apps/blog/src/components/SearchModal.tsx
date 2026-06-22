'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

interface SearchResult {
  id: string; title: string; slug: string;
  excerpt: string | null; tags: string[];
  published_at: string | null;
  author: { full_name: string } | null;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/v1';

async function searchPosts(q: string): Promise<SearchResult[]> {
  if (!q.trim()) return [];
  const res = await fetch(`${API_URL}/blog/posts?q=${encodeURIComponent(q)}&limit=8`);
  if (!res.ok) return [];
  const json = await res.json();
  return json.data ?? [];
}

function useDebounce<T>(value: T, ms: number): T {
  const [d, setD] = useState(value);
  useEffect(() => { const t = setTimeout(() => setD(value), ms); return () => clearTimeout(t); }, [value, ms]);
  return d;
}

function SearchModal({ onClose }: { onClose: () => void }) {
  const [query, setQuery]     = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef              = useRef<HTMLInputElement>(null);
  const debouncedQ            = useDebounce(query, 300);

  useEffect(() => { inputRef.current?.focus(); }, []);

  useEffect(() => {
    if (!debouncedQ.trim()) { setResults([]); return; }
    setLoading(true);
    searchPosts(debouncedQ).then(setResults).finally(() => setLoading(false));
  }, [debouncedQ]);

  const onKey = useCallback((e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }, [onClose]);
  useEffect(() => { document.addEventListener('keydown', onKey); return () => document.removeEventListener('keydown', onKey); }, [onKey]);

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-20 px-4"
         onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Input row */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100">
          <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          <input ref={inputRef} type="text" placeholder="Tìm kiếm bài viết..."
                 value={query} onChange={(e) => setQuery(e.target.value)}
                 className="flex-1 text-sm outline-none text-gray-900 placeholder-gray-400"/>
          {loading && <div className="w-4 h-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin shrink-0"/>}
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xs border border-gray-200 rounded px-1.5 py-0.5">ESC</button>
        </div>

        {/* Results */}
        <div className="max-h-[60vh] overflow-y-auto">
          {!query.trim() && (
            <div className="py-8 text-center text-sm text-gray-400">Nhập từ khoá để tìm kiếm bài viết</div>
          )}
          {query.trim() && !loading && results.length === 0 && (
            <div className="py-10 text-center text-sm text-gray-400">Không tìm thấy kết quả cho &ldquo;{query}&rdquo;</div>
          )}
          {results.map((post) => (
            <a key={post.id} href={`/${post.slug}`} onClick={onClose}
               className="flex flex-col gap-1 px-4 py-3 hover:bg-gray-50 border-b border-gray-50 last:border-0 transition-colors">
              <div className="flex flex-wrap gap-1 mb-0.5">
                {post.tags.slice(0, 3).map((t) => (
                  <span key={t} className="text-[10px] font-medium bg-primary-50 text-primary-700 rounded px-1.5 py-0.5">{t}</span>
                ))}
              </div>
              <p className="text-sm font-semibold text-gray-900 line-clamp-1">{post.title}</p>
              {post.excerpt && <p className="text-xs text-gray-500 line-clamp-1">{post.excerpt}</p>}
              {post.author && <p className="text-[10px] text-gray-400">{post.author.full_name}</p>}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SearchTrigger() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setOpen(true); } };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, []);

  return (
    <>
      <button onClick={() => setOpen(true)}
              className="flex items-center gap-2 text-sm text-slate-400 bg-slate-800 hover:bg-slate-700
                         border border-slate-700 rounded-lg px-3 py-1.5 transition-colors w-full max-w-[240px]">
        <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
        </svg>
        <span className="flex-1 text-left text-xs">Tìm kiếm</span>
        <kbd className="text-[10px] font-mono bg-slate-700 border border-slate-600 rounded px-1 py-0.5 hidden sm:inline">⌘K</kbd>
      </button>
      {open && <SearchModal onClose={() => setOpen(false)} />}
    </>
  );
}

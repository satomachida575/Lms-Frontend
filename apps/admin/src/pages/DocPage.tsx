import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MarkdownRenderer } from '../components/MarkdownRenderer';

interface DocPageProps {
  docPath: string;   // relative path inside /api/docs, e.g. "05_test/uat-plan.md"
  title: string;
  backLabel?: string;
}

export function DocPage({ docPath, title, backLabel = '← Quay lại 要件管理' }: DocPageProps) {
  const [content, setContent] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    setLoading(true);
    setContent(null);
    setError('');
    fetch(`/api/docs/${docPath}`)
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.text();
      })
      .then(text => { setContent(text); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  }, [docPath]);

  // Scroll to anchor after content renders
  useEffect(() => {
    if (!content || loading) return;
    const hash = location.hash.slice(1);
    if (!hash) return;
    // Give MarkdownRenderer time to paint
    const t = setTimeout(() => {
      const el = document.getElementById(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Brief highlight
        el.classList.add('bg-yellow-50');
        setTimeout(() => el.classList.remove('bg-yellow-50'), 2000);
      }
    }, 120);
    return () => clearTimeout(t);
  }, [content, loading, location.hash]);

  return (
    <div>
      <div className="flex items-center gap-3 mb-5">
        <Link to="/requirements" className="text-sm text-gray-500 hover:text-gray-800 transition-colors">{backLabel}</Link>
        <span className="text-gray-300">/</span>
        <span className="text-sm font-semibold text-gray-700">{title}</span>
        <span className="ml-auto text-xs text-gray-400 font-mono bg-gray-100 px-2 py-0.5 rounded">docs/{docPath}</span>
      </div>

      {loading && (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400">
          Đang tải tài liệu...
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-700 text-sm">
          Không tải được file: <code className="font-mono">docs/{docPath}</code> — {error}
        </div>
      )}

      {content && (
        <div className="bg-white rounded-xl border border-gray-200 px-8 py-6 max-w-5xl">
          <MarkdownRenderer content={content} />
        </div>
      )}
    </div>
  );
}

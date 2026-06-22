import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { toAnchor, findNearestHeading } from '../lib/mdAnchor';

interface ExcerptInfo {
  text: string;
  heading: string | null;   // nearest heading above the match
  anchor: string | null;    // anchor id for that heading
}

interface DocMatch {
  docTitle: string;
  docPath: string;
  fileName: string;
  excerpts: ExcerptInfo[];
}

interface Props {
  functionId: string;   // e.g. "AD-01"
  functionName: string; // e.g. "Admin Dashboard"
  onClose: () => void;
}

const SEARCH_DOCS = [
  { title: '要求定義',          file: '01_requirements/requirements.md',      route: '/requirements/requirements' },
  { title: '要件定義 (Spec)',   file: '02_specifications/specifications.md',  route: '/requirements/specifications' },
  { title: '基本設計 — UI',    file: '03_basic-design/ui-design.md',         route: '/requirements/ui-design' },
  { title: '詳細設計 — API',   file: '04_detail-design/api-design.md',       route: '/requirements/api-design' },
  { title: '詳細設計 — Component', file: '04_detail-design/component-design.md', route: '/requirements/component-design' },
  { title: 'UT Plan',          file: '05_test/ut-plan.md',                   route: '/requirements/ut-plan' },
  { title: 'IT Plan',          file: '05_test/it-plan.md',                   route: '/requirements/it-plan' },
  { title: 'ST Plan',          file: '05_test/st-plan.md',                   route: '/requirements/st-plan' },
  { title: 'UAT Plan',         file: '05_test/uat-plan.md',                  route: '/requirements/uat-plan' },
  { title: 'UT Result',        file: '05_test/ut-result.md',                 route: '/requirements/ut-result' },
];

const CONTEXT_LINES = 4; // lines before/after match to show

function extractExcerpts(content: string, query: string): ExcerptInfo[] {
  const lines = content.split('\n');
  const results: ExcerptInfo[] = [];
  const seen = new Set<number>();

  lines.forEach((line, idx) => {
    if (line.toLowerCase().includes(query.toLowerCase())) {
      const start = Math.max(0, idx - CONTEXT_LINES);
      const end = Math.min(lines.length - 1, idx + CONTEXT_LINES);
      if ([...Array(end - start + 1).keys()].some(k => seen.has(start + k))) return;
      for (let k = start; k <= end; k++) seen.add(k);
      const heading = findNearestHeading(lines, idx);
      results.push({
        text: lines.slice(start, end + 1).join('\n'),
        heading,
        anchor: heading ? toAnchor(heading) : null,
      });
    }
  });
  return results;
}

function highlight(text: string, query: string) {
  const parts = text.split(new RegExp(`(${query.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')})`, 'gi'));
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase()
      ? <mark key={i} className="bg-yellow-200 text-yellow-900 rounded px-0.5">{part}</mark>
      : part
  );
}

export function DocSearchDrawer({ functionId, functionName, onClose }: Props) {
  const [matches, setMatches] = useState<DocMatch[]>([]);
  const [loading, setLoading] = useState(true);

  const search = useCallback(async () => {
    setLoading(true);
    const results: DocMatch[] = [];

    await Promise.all(
      SEARCH_DOCS.map(async (doc) => {
        try {
          const res = await fetch(`/api/docs/${doc.file}`);
          if (!res.ok) return;
          const text = await res.text();
          const excerpts = extractExcerpts(text, functionId);
          if (excerpts.length > 0) {
            results.push({ docTitle: doc.title, docPath: doc.route, fileName: doc.file, excerpts });
          }
        } catch { /* skip missing files */ }
      })
    );

    // Sort by doc order
    results.sort((a, b) =>
      SEARCH_DOCS.findIndex(d => d.route === a.docPath) - SEARCH_DOCS.findIndex(d => d.route === b.docPath)
    );
    setMatches(results);
    setLoading(false);
  }, [functionId]);

  useEffect(() => { search(); }, [search]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/20 z-40" onClick={onClose} />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-[560px] bg-white shadow-2xl z-50 flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between p-5 border-b border-gray-200 bg-gray-50">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-sm bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded">{functionId}</span>
              <span className="font-semibold text-gray-800 text-sm">{functionName}</span>
            </div>
            <p className="text-xs text-gray-400 mt-1">Tìm kiếm trong {SEARCH_DOCS.length} tài liệu V-model</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-xl leading-none ml-4">✕</button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {loading && (
            <div className="text-center text-gray-400 py-12 text-sm">Đang tìm kiếm...</div>
          )}

          {!loading && matches.length === 0 && (
            <div className="text-center text-gray-400 py-12">
              <div className="text-3xl mb-2">🔍</div>
              <div className="text-sm">Không tìm thấy <strong>{functionId}</strong> trong các tài liệu</div>
            </div>
          )}

          {!loading && matches.map((match) => (
            <div key={match.docPath} className="border border-gray-200 rounded-xl overflow-hidden">
              {/* Doc header */}
              <div className="flex items-center justify-between px-4 py-2.5 bg-indigo-50 border-b border-indigo-100">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-indigo-700">{match.docTitle}</span>
                  <span className="text-xs text-indigo-400">· {match.excerpts.length} đoạn</span>
                </div>
                <Link
                  to={match.docPath}
                  onClick={onClose}
                  className="text-xs text-indigo-600 hover:text-indigo-800 hover:underline font-medium"
                >
                  Xem đầy đủ →
                </Link>
              </div>

              {/* Excerpts */}
              <div className="divide-y divide-gray-100">
                {match.excerpts.map((excerpt, ei) => (
                  <div key={ei} className="bg-white">
                    {/* Section heading + deep link */}
                    {excerpt.heading && (
                      <div className="flex items-center justify-between px-4 pt-2.5 pb-1">
                        <span className="text-xs text-gray-400 truncate">§ {excerpt.heading}</span>
                        <Link
                          to={`${match.docPath}#${excerpt.anchor}`}
                          onClick={onClose}
                          className="text-xs text-indigo-500 hover:text-indigo-700 hover:underline font-medium shrink-0 ml-2"
                          title={`Mở đúng vị trí: ${excerpt.heading}`}
                        >
                          Đến đúng vị trí ↗
                        </Link>
                      </div>
                    )}
                    <pre className="px-4 py-2 text-xs font-mono text-gray-700 leading-relaxed whitespace-pre-wrap overflow-x-auto">
                      {excerpt.text.split('\n').map((line, li) => (
                        <div
                          key={li}
                          className={line.toLowerCase().includes(functionId.toLowerCase()) ? 'bg-yellow-100 -mx-4 px-4' : ''}
                        >
                          {highlight(line, functionId)}
                        </div>
                      ))}
                    </pre>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        {!loading && matches.length > 0 && (
          <div className="border-t border-gray-200 px-5 py-3 bg-gray-50 text-xs text-gray-400">
            Tìm thấy trong {matches.length} tài liệu · Click "Xem đầy đủ →" để mở tài liệu
          </div>
        )}
      </div>
    </>
  );
}

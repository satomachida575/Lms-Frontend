import { useEffect, useState } from 'react';
import { adminApi } from '@lms/api-client';
import { Search } from 'lucide-react';

interface Bug {
  id: string;
  date: string;
  severity: string;
  phase: string;
  category: string;
  desc: string;
  rootCause: string;
  fix: string;
  files: string;
  tc: string;
}

const SEV_META: Record<string, { chip: string; label: string; desc: string }> = {
  P1: { chip: 'bg-red-100 text-red-700 border-red-200',    label: 'P1 — Critical', desc: 'Hệ thống không dùng được, data mất, security breach' },
  P2: { chip: 'bg-orange-100 text-orange-700 border-orange-200', label: 'P2 — High',     desc: 'Tính năng chính bị lỗi, không có workaround' },
  P3: { chip: 'bg-yellow-100 text-yellow-700 border-yellow-200', label: 'P3 — Medium',   desc: 'Lỗi nhỏ, có workaround hoặc ảnh hưởng ít người dùng' },
  P4: { chip: 'bg-gray-100 text-gray-600 border-gray-200',  label: 'P4 — Low',      desc: 'Cosmetic / UX minor, không ảnh hưởng chức năng' },
};

const CAT_COLORS: Record<string, string> = {
  Config:    'bg-purple-50 text-purple-700 border-purple-200',
  Docker:    'bg-blue-50 text-blue-700 border-blue-200',
  Frontend:  'bg-cyan-50 text-cyan-700 border-cyan-200',
  Backend:   'bg-emerald-50 text-emerald-700 border-emerald-200',
  API:       'bg-indigo-50 text-indigo-700 border-indigo-200',
  Auth:      'bg-rose-50 text-rose-700 border-rose-200',
  'Admin UI':'bg-amber-50 text-amber-700 border-amber-200',
  'UI/UX':   'bg-pink-50 text-pink-700 border-pink-200',
};

function parseMarkdownTable(md: string): Bug[] {
  const bugs: Bug[] = [];
  const lines = md.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('| BUG-')) continue;
    const cells = trimmed.split('|').map(c => c.trim()).filter((_, i) => i > 0);
    if (cells.length < 9) continue;
    bugs.push({
      id:        cells[0] ?? '',
      date:      cells[1] ?? '',
      severity:  cells[2] ?? '',
      phase:     cells[3] ?? '',
      category:  cells[4] ?? '',
      desc:      cells[5] ?? '',
      rootCause: cells[6] ?? '',
      fix:       cells[7] ?? '',
      files:     cells[8] ?? '',
      tc:        cells[9] ?? '',
    });
  }
  bugs.sort((a, b) => {
    const na = parseInt(a.id.replace('BUG-', ''), 10);
    const nb = parseInt(b.id.replace('BUG-', ''), 10);
    return na - nb;
  });
  return bugs;
}

export function BugPage() {
  const [bugs, setBugs]         = useState<Bug[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [q, setQ]               = useState('');
  const [sevFilter, setSev]     = useState('all');
  const [catFilter, setCat]     = useState('all');
  const [phaseFilter, setPhase] = useState('all');
  const [expanded, setExp]      = useState<string | null>(null);
  const [showLegend, setLegend] = useState(false);

  useEffect(() => {
    adminApi.getBugReport()
      .then(res => { setBugs(parseMarkdownTable(res.data.data.content)); setLoading(false); })
      .catch(() => { setError('Không tải được bug report. Kiểm tra backend đang chạy.'); setLoading(false); });
  }, []);

  const qLow = q.toLowerCase();

  const uniquePhases = ['all', ...Array.from(new Set(bugs.map(b => b.phase))).sort()];
  const uniqueCats   = ['all', ...Array.from(new Set(bugs.map(b => b.category).filter(Boolean))).sort()];

  const filtered = bugs.filter(b => {
    const matchSev   = sevFilter   === 'all' || b.severity === sevFilter;
    const matchCat   = catFilter   === 'all' || b.category === catFilter;
    const matchPhase = phaseFilter === 'all' || b.phase    === phaseFilter;
    const matchQ     = !q || [b.id, b.desc, b.rootCause, b.fix, b.files, b.category].some(f => f.toLowerCase().includes(qLow));
    return matchSev && matchCat && matchPhase && matchQ;
  });

  const sevCounts: Record<string, number> = { all: bugs.length, P1: 0, P2: 0, P3: 0, P4: 0 };
  bugs.forEach(b => { if (b.severity in sevCounts) sevCounts[b.severity]++; });

  const catCount = (c: string) => c === 'all' ? bugs.length : bugs.filter(b => b.category === c).length;
  const phaseCount = (p: string) => p === 'all' ? bugs.length : bugs.filter(b => b.phase === p).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bug管理 <span className="text-base font-normal text-gray-400 ml-1">Bug Fix Log</span></h1>
          <p className="text-xs text-gray-400 mt-0.5">Nguồn: <span className="font-mono">docs/05_test/bug-fix.md</span> — tự động sync khi reload</p>
        </div>
        <button onClick={() => setLegend(v => !v)}
          className="text-xs text-indigo-600 hover:text-indigo-800 border border-indigo-200 rounded-lg px-3 py-1.5 hover:bg-indigo-50 transition-colors">
          {showLegend ? '▲ Ẩn chú thích' : '▼ Xem chú thích'}
        </button>
      </div>

      {/* Legend */}
      {showLegend && (
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-3">
          <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Ký hiệu Severity</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(['P1','P2','P3','P4'] as const).map(s => (
              <div key={s} className={`rounded-lg p-3 border ${SEV_META[s].chip}`}>
                <p className="text-xs font-bold">{SEV_META[s].label}</p>
                <p className="text-xs mt-0.5 opacity-80">{SEV_META[s].desc}</p>
              </div>
            ))}
          </div>
          <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider mt-2">Category</p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(CAT_COLORS).map(([cat, cls]) => (
              <span key={cat} className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${cls}`}>{cat}</span>
            ))}
          </div>
          <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider mt-2">Phase found</p>
          <p className="text-xs text-gray-500">UT — Unit Test &nbsp;|&nbsp; IT — Integration Test &nbsp;|&nbsp; ST — System Test &nbsp;|&nbsp; UAT — User Acceptance Test &nbsp;|&nbsp; Manual — Phát hiện thủ công</p>
        </div>
      )}

      {/* Search */}
      <div className="relative max-w-sm">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><Search size={14} /></span>
        <input value={q} onChange={e => setQ(e.target.value)}
          placeholder="Tìm ID, mô tả, root cause, file, category..."
          className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
      </div>

      {/* Severity filter */}
      <div className="space-y-2">
        <p className="text-xs text-gray-500 font-medium">Severity</p>
        <div className="flex gap-2 flex-wrap">
          {(['all', 'P1', 'P2', 'P3', 'P4'] as const).map(s => (
            <button key={s} onClick={() => setSev(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                sevFilter === s
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : s === 'all' ? 'bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200'
                  : `${SEV_META[s].chip} hover:opacity-80`
              }`}>
              {s === 'all' ? `Tất cả (${sevCounts.all})` : `${s} (${sevCounts[s] ?? 0})`}
            </button>
          ))}
        </div>
      </div>

      {/* Category filter */}
      <div className="space-y-2">
        <p className="text-xs text-gray-500 font-medium">Category</p>
        <div className="flex gap-2 flex-wrap">
          {uniqueCats.map(c => (
            <button key={c} onClick={() => setCat(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                catFilter === c
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : c === 'all'
                    ? 'bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200'
                    : `${CAT_COLORS[c] ?? 'bg-gray-100 text-gray-600 border-gray-200'} hover:opacity-80`
              }`}>
              {c === 'all' ? `Tất cả (${catCount('all')})` : `${c} (${catCount(c)})`}
            </button>
          ))}
        </div>
      </div>

      {/* Phase filter */}
      <div className="space-y-2">
        <p className="text-xs text-gray-500 font-medium">Phase found</p>
        <div className="flex gap-2 flex-wrap">
          {uniquePhases.map(p => (
            <button key={p} onClick={() => setPhase(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                phaseFilter === p
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200'
              }`}>
              {p === 'all' ? `Tất cả (${phaseCount('all')})` : `${p} (${phaseCount(p)})`}
            </button>
          ))}
        </div>
      </div>

      {q && <p className="text-xs text-gray-400">{filtered.length} kết quả</p>}

      {/* Table */}
      {loading ? (
        <div className="py-20 text-center text-gray-400">Đang tải...</div>
      ) : error ? (
        <div className="py-10 text-center text-red-500 text-sm">{error}</div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
          <table className="w-full text-sm min-w-[960px]">
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider">
              <tr>
                <th className="px-3 py-3 text-left w-24">ID</th>
                <th className="px-3 py-3 text-left w-24">Ngày</th>
                <th className="px-3 py-3 text-left w-20">Severity</th>
                <th className="px-3 py-3 text-left w-28">Phase</th>
                <th className="px-3 py-3 text-left w-24">Category</th>
                <th className="px-3 py-3 text-left">Mô tả / Root Cause / Fix</th>
                <th className="px-3 py-3 text-left w-44">File thay đổi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(b => {
                const exp = expanded === b.id;
                const catCls = CAT_COLORS[b.category] ?? 'bg-gray-100 text-gray-600 border-gray-200';
                return (
                  <tr key={b.id} className="hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => setExp(exp ? null : b.id)}>
                    <td className="px-3 py-3 font-mono text-xs font-semibold text-indigo-700">{b.id}</td>
                    <td className="px-3 py-3 text-xs text-gray-500">{b.date}</td>
                    <td className="px-3 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border ${SEV_META[b.severity]?.chip ?? 'bg-gray-100 text-gray-500 border-gray-200'}`}>
                        {b.severity}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-xs text-gray-500">{b.phase}</td>
                    <td className="px-3 py-3">
                      {b.category && (
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${catCls}`}>
                          {b.category}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-medium text-gray-900 leading-snug">{b.desc}</p>
                      {exp && (
                        <div className="mt-3 space-y-2">
                          <div className="bg-red-50 rounded-lg p-3 border border-red-100">
                            <p className="text-xs font-semibold text-red-700 mb-1">Root Cause</p>
                            <p className="text-xs text-red-800 leading-relaxed">{b.rootCause}</p>
                          </div>
                          <div className="bg-green-50 rounded-lg p-3 border border-green-100">
                            <p className="text-xs font-semibold text-green-700 mb-1">Fix</p>
                            <p className="text-xs text-green-800 leading-relaxed">{b.fix}</p>
                          </div>
                          {b.tc && b.tc !== '—' && (
                            <p className="text-xs text-gray-400">TC: {b.tc}</p>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-3 text-xs text-gray-500 font-mono leading-relaxed">{b.files}</td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="py-12 text-center text-gray-400">Không tìm thấy bug nào.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

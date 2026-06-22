import { useEffect, useRef, useState } from 'react';
import { adminApi } from '@lms/api-client';
import { Pencil, Calendar, Loader2, Play } from 'lucide-react';

type Priority = 'P1' | 'P2' | 'P3' | 'P4';
type Status   = 'todo' | 'doing' | 'done';
type RunType  = 'backup-db';

interface Task {
  id: string;
  order: number;
  priority: Priority;
  phase: string;
  condition: string;
  title: string;
  detail: string;
  status: Status;
  runType?: RunType | null;
  batchScript?: string | null;
  saveFolder?: string | null;
  lastRunAt?: string | null;
}

const PRIORITY_META: Record<Priority, { label: string; badge: string }> = {
  P1: { label: 'P1 Critical', badge: 'bg-red-100 text-red-700 border-red-200' },
  P2: { label: 'P2 High',     badge: 'bg-orange-100 text-orange-700 border-orange-200' },
  P3: { label: 'P3 Medium',   badge: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  P4: { label: 'P4 Low',      badge: 'bg-gray-100 text-gray-600 border-gray-200' },
};

const STATUS_META: Record<Status, { label: string; cls: string }> = {
  todo:  { label: 'Chưa làm',   cls: 'bg-gray-100 text-gray-600' },
  doing: { label: 'Đang làm',   cls: 'bg-blue-100 text-blue-700' },
  done:  { label: 'Hoàn thành', cls: 'bg-green-100 text-green-700' },
};

const DEFAULT_BATCH: Record<string, string> = {
  'backup-db': `# Backup PostgreSQL — chạy pg_dump bên trong Docker container\ndocker exec lms-postgres-dev \\\n  pg_dump -U test_user lms_staging\n\n# Restore:\n# docker exec -i lms-postgres-dev \\\n#   psql -U test_user lms_staging < backup-YYYYMMDD.sql`,
};

// map snake_case API response → camelCase Task
function mapTask(r: any): Task {
  return {
    id:          r.id,
    order:       r.order,
    priority:    r.priority,
    phase:       r.phase,
    condition:   r.condition,
    title:       r.title,
    detail:      r.detail,
    status:      r.status,
    runType:     r.runType ?? r.run_type ?? null,
    batchScript: r.batchScript ?? r.batch_script ?? null,
    saveFolder:  r.saveFolder ?? r.save_folder ?? null,
    lastRunAt:   r.lastRunAt ?? r.last_run_at ?? null,
  };
}

type FormState = Omit<Task, 'id' | 'order'>;
const emptyForm = (): FormState => ({
  priority: 'P2', phase: '', condition: '', title: '', detail: '',
  status: 'todo', runType: undefined, batchScript: undefined, saveFolder: undefined,
});

async function runTask(runType: RunType): Promise<{ ok: boolean; message: string }> {
  if (runType === 'backup-db') {
    try {
      const res = await adminApi.backupDb() as any;
      const blob: Blob = res.data;
      const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `lms-backup-${date}.sql`;
      document.body.appendChild(a); a.click();
      document.body.removeChild(a); URL.revokeObjectURL(url);
      return { ok: true, message: `Backup OK — lms-backup-${date}.sql đã tải về.` };
    } catch (err: any) {
      const msg = err?.response?.data?.error?.message ?? err?.message ?? 'Lỗi không xác định';
      return { ok: false, message: `Backup thất bại: ${msg}` };
    }
  }
  return { ok: false, message: 'Unknown run type' };
}

export function TodoPage() {
  const [tasks, setTasks]         = useState<Task[]>([]);
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState<Status | 'all'>('all');
  const [modal, setModal]         = useState<'create' | 'edit' | 'batch' | null>(null);
  const [editing, setEditing]     = useState<Task | null>(null);
  const [form, setForm]           = useState<FormState>(emptyForm());
  const [batchText, setBatchText] = useState('');
  const [expanded, setExpanded]   = useState<string | null>(null);
  const [deleteId, setDeleteId]   = useState<string | null>(null);
  const [running, setRunning]     = useState<string | null>(null);
  const [runMsg, setRunMsg]       = useState<{ id: string; ok: boolean; msg: string } | null>(null);
  const [saving, setSaving]       = useState(false);


  // ── Load from API ─────────────────────────────────────────────────────────
  useEffect(() => {
    adminApi.getTasks()
      .then((res: any) => { setTasks((res.data.data as any[]).map(mapTask)); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // ── CRUD ──────────────────────────────────────────────────────────────────
  const openCreate = () => { setForm(emptyForm()); setEditing(null); setModal('create'); };
  const openEdit   = (t: Task) => {
    setForm({ priority: t.priority, phase: t.phase, condition: t.condition, title: t.title,
              detail: t.detail, status: t.status, runType: t.runType, batchScript: t.batchScript, saveFolder: t.saveFolder });
    setEditing(t); setModal('edit');
  };
  const closeModal = () => { setModal(null); setEditing(null); setSaving(false); };

  const setF = (k: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm(f => ({ ...f, [k]: e.target.value || undefined }));

  const saveTask = async () => {
    if (!form.title.trim() || saving) return;
    setSaving(true);
    try {
      const body = {
        priority: form.priority, phase: form.phase, condition: form.condition,
        title: form.title, detail: form.detail, status: form.status,
        run_type: form.runType ?? null,
        batch_script: form.batchScript ?? (form.runType ? DEFAULT_BATCH[form.runType] : null) ?? null,
        save_folder: form.saveFolder ?? null,
      };
      if (modal === 'create') {
        const res: any = await adminApi.createTask(body);
        setTasks(prev => [...prev, mapTask(res.data.data)]);
      } else if (editing) {
        const res: any = await adminApi.updateTask(editing.id, body);
        setTasks(prev => prev.map(t => t.id === editing.id ? mapTask(res.data.data) : t));
      }
      closeModal();
    } catch { setSaving(false); }
  };

  const setStatus = async (id: string, status: Status) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t));
    await adminApi.updateTask(id, { status }).catch(() => {});
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    await adminApi.deleteTask(deleteId).catch(() => {});
    setTasks(prev => prev.filter(t => t.id !== deleteId));
    setDeleteId(null);
  };

  // ── Batch script ──────────────────────────────────────────────────────────
  const openBatch = (t: Task) => {
    setBatchText(t.batchScript ?? (t.runType ? DEFAULT_BATCH[t.runType] : '') ?? '');
    setEditing(t); setModal('batch');
  };
  const saveBatch = async () => {
    if (!editing || saving) return;
    setSaving(true);
    try {
      const res: any = await adminApi.updateTask(editing.id, { batch_script: batchText });
      setTasks(prev => prev.map(t => t.id === editing.id ? mapTask(res.data.data) : t));
      closeModal();
    } catch { setSaving(false); }
  };

  // ── Run ───────────────────────────────────────────────────────────────────
  const handleRun = async (t: Task) => {
    if (!t.runType || running) return;
    setRunning(t.id); setRunMsg(null);
    const result = await runTask(t.runType as RunType);
    setRunning(null);
    setRunMsg({ id: t.id, ok: result.ok, msg: result.message });
    setTimeout(() => setRunMsg(r => r?.id === t.id ? null : r), 8000);
    if (result.ok) {
      const now = new Date().toISOString();
      const res: any = await adminApi.updateTask(t.id, { status: 'done', last_run_at: now }).catch(() => null);
      if (res) setTasks(prev => prev.map(x => x.id === t.id ? mapTask(res.data.data) : x));
    }
  };


  // ── Display ───────────────────────────────────────────────────────────────
  const sorted = [...tasks].sort((a, b) => a.order - b.order).filter(t => filter === 'all' || t.status === filter);
  const counts = { all: tasks.length, todo: 0, doing: 0, done: 0 };
  tasks.forEach(t => { if (t.status in counts) (counts as any)[t.status]++; });

  if (loading) return <div className="py-20 text-center text-gray-400">Đang tải...</div>;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">やること <span className="text-base font-normal text-gray-400 ml-1">Task List</span></h1>
          <p className="text-xs text-gray-400 mt-0.5">Nhấn tiêu đề để xem chi tiết</p>
        </div>
        <button onClick={openCreate} className="btn-primary text-sm px-4 py-2">+ Thêm task</button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {(['all', 'todo', 'doing', 'done'] as const).map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === s ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {s === 'all' ? `Tất cả (${counts.all})` : s === 'todo' ? `Chưa làm (${counts.todo})` : s === 'doing' ? `Đang làm (${counts.doing})` : `Xong (${counts.done})`}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
        <table className="w-full text-sm min-w-[860px]">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider">
            <tr>
              <th className="px-2 py-3 w-8"></th>
              <th className="px-3 py-3 text-left w-8">#</th>
              <th className="px-3 py-3 text-left w-32">Ưu tiên</th>
              <th className="px-3 py-3 text-left w-36">Phase</th>
              <th className="px-3 py-3 text-left">Tiêu đề / Điều kiện</th>
              <th className="px-3 py-3 text-left w-28">Trạng thái</th>
              <th className="px-3 py-3 text-center w-44">Run</th>
              <th className="px-3 py-3 text-left w-36">Lần Run cuối</th>
              <th className="px-3 py-3 text-center w-28">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sorted.map((t, i) => {
              const pm = PRIORITY_META[t.priority];
              const sm = STATUS_META[t.status];
              const exp = expanded === t.id;
              const isRunning = running === t.id;
              const msg = runMsg?.id === t.id ? runMsg : null;
              return (
                <tr key={t.id}
                  className="transition-colors hover:bg-gray-50">
                  <td className="px-2 py-3"></td>
                  <td className="px-3 py-3 text-gray-400 font-mono text-xs">{i + 1}</td>
                  <td className="px-3 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border ${pm?.badge ?? ''}`}>{pm?.label ?? t.priority}</span>
                  </td>
                  <td className="px-3 py-3 text-gray-500 text-xs">{t.phase}</td>
                  <td className="px-3 py-3">
                    <button onClick={() => setExpanded(exp ? null : t.id)} className="text-left w-full">
                      <p className="font-medium text-gray-900">{t.title}</p>
                      {msg && <p className={`mt-1 text-xs font-medium rounded px-2 py-1 ${msg.ok ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>{msg.msg}</p>}
                      {exp && (
                        <div className="mt-2 space-y-1">
                          {t.condition && <p className="flex items-center gap-1 text-xs text-gray-400"><Calendar size={11} />{t.condition}</p>}
                          <pre className="text-xs text-gray-600 bg-gray-50 rounded-lg p-3 whitespace-pre-wrap font-mono border border-gray-200 text-left">{t.detail}</pre>
                        </div>
                      )}
                    </button>
                  </td>
                  <td className="px-3 py-3">
                    <select value={t.status} onChange={e => setStatus(t.id, e.target.value as Status)}
                      className={`text-xs rounded-full px-2 py-1 font-medium border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-400 ${sm.cls}`}>
                      <option value="todo">Chưa làm</option>
                      <option value="doing">Đang làm</option>
                      <option value="done">Hoàn thành</option>
                    </select>
                  </td>
                  <td className="px-3 py-3 text-center">
                    {t.runType ? (
                      <div className="flex items-center justify-center gap-1.5">
                        <button onClick={() => handleRun(t)} disabled={!!running}
                          className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${isRunning ? 'bg-yellow-100 text-yellow-700 cursor-wait' : 'bg-emerald-500 text-white hover:bg-emerald-600'} disabled:opacity-50`}>
                          {isRunning ? <Loader2 size={13} className="animate-spin" /> : <><Play size={12} /> Run</>}
                        </button>
                        <button onClick={() => openBatch(t)} title="Sửa batch script"
                          className="px-2 py-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-100 transition-colors">
                          <Pencil size={13} />
                        </button>
                      </div>
                    ) : <span className="text-gray-200 text-xs">—</span>}
                  </td>
                  <td className="px-3 py-3">
                    {t.lastRunAt ? (
                      <div className="text-xs text-gray-500">
                        <p>{new Date(t.lastRunAt).toLocaleDateString('vi-VN')}</p>
                        <p className="text-gray-400">{new Date(t.lastRunAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                    ) : <span className="text-gray-300 text-xs">—</span>}
                  </td>
                  <td className="px-3 py-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button onClick={() => openEdit(t)} className="text-xs text-indigo-600 hover:text-indigo-800 font-medium">Sửa</button>
                      <span className="text-gray-200">|</span>
                      <button onClick={() => setDeleteId(t.id)} className="text-xs text-red-500 hover:text-red-700 font-medium">Xóa</button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {sorted.length === 0 && <tr><td colSpan={9} className="py-12 text-center text-gray-400">Không có task nào.</td></tr>}
          </tbody>
        </table>
      </div>

      {/* Create / Edit modal */}
      {(modal === 'create' || modal === 'edit') && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={closeModal}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-bold text-gray-900">{modal === 'create' ? 'Thêm task mới' : 'Sửa task'}</h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tiêu đề *</label>
                <input value={form.title} onChange={setF('title')} placeholder="vd: Backup DB định kỳ"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Độ ưu tiên</label>
                  <select value={form.priority} onChange={setF('priority')}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400">
                    <option value="P1">P1 — Critical</option>
                    <option value="P2">P2 — High</option>
                    <option value="P3">P3 — Medium</option>
                    <option value="P4">P4 — Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                  <select value={form.status} onChange={setF('status')}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400">
                    <option value="todo">Chưa làm</option>
                    <option value="doing">Đang làm</option>
                    <option value="done">Hoàn thành</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phase</label>
                <input value={form.phase} onChange={setF('phase')} placeholder="vd: Ngay bây giờ / Trước launch"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Điều kiện / Khi nào làm</label>
                <input value={form.condition} onChange={setF('condition')} placeholder="vd: Sau khi nhập data / Hàng ngày"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Loại Run <span className="text-gray-400 font-normal">(tuỳ chọn)</span></label>
                <select value={form.runType ?? ''} onChange={setF('runType')}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400">
                  <option value="">— Không có nút Run —</option>
                  <option value="backup-db">backup-db — pg_dump → tải file .sql</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Chi tiết / Hướng dẫn</label>
                <textarea rows={5} value={form.detail} onChange={setF('detail')} placeholder="Mô tả, hướng dẫn thực hiện..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none" />
              </div>
            </div>
            <div className="p-6 border-t border-gray-100 flex gap-3 justify-end">
              <button onClick={closeModal} className="px-4 py-2 rounded-lg text-sm text-gray-600 border border-gray-200 hover:bg-gray-50">Huỷ</button>
              <button onClick={saveTask} disabled={!form.title.trim() || saving}
                className="px-5 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40">
                {saving ? 'Đang lưu...' : modal === 'create' ? 'Thêm' : 'Lưu'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Batch script modal */}
      {modal === 'batch' && editing && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={closeModal}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-100 flex items-center justify-between shrink-0">
              <div>
                <h2 className="font-bold text-gray-900">Sửa Batch Script</h2>
                <p className="text-xs text-gray-400 mt-0.5">{editing.title} — <span className="font-mono">{editing.runType}</span></p>
              </div>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
            </div>
            <div className="p-6 flex-1 overflow-auto">
              <p className="text-xs text-gray-500 mb-3">Nội dung này để tham khảo/ghi chú — lệnh thực tế được backend thực thi server-side.</p>
              <textarea value={batchText} onChange={e => setBatchText(e.target.value)} rows={18} spellCheck={false}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none bg-gray-950 text-green-400" />
            </div>
            <div className="p-6 border-t border-gray-100 flex gap-3 justify-end shrink-0">
              <button onClick={closeModal} className="px-4 py-2 rounded-lg text-sm text-gray-600 border border-gray-200 hover:bg-gray-50">Huỷ</button>
              <button onClick={saveBatch} disabled={saving}
                className="px-5 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40">
                {saving ? 'Đang lưu...' : 'Lưu script'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4">
            <h2 className="font-bold text-gray-900">Xóa task?</h2>
            <p className="text-sm text-gray-600">Task sẽ bị xóa khỏi DB. Không thể khôi phục.</p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setDeleteId(null)} className="px-4 py-2 rounded-lg text-sm border border-gray-200 hover:bg-gray-50">Huỷ</button>
              <button onClick={confirmDelete} className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-red-600 hover:bg-red-700">Xóa</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

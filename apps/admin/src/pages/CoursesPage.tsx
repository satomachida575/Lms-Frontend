import { useEffect, useRef, useState } from 'react';
import { adminApi } from '@lms/api-client';
import type { Course } from '@lms/api-client';
import { ClipboardList, ChevronDown, ChevronUp, Pencil, Camera, Loader2 } from 'lucide-react';

const STATUS: Record<string, { label: string; badge: string }> = {
  DRAFT: { label: 'Nháp', badge: 'badge-gray' },
  PENDING: { label: 'Chờ duyệt', badge: 'badge-yellow' },
  PUBLISHED: { label: 'Đã xuất bản', badge: 'badge-green' },
  ARCHIVED: { label: 'Lưu trữ', badge: 'badge-gray' },
};

type EditForm = {
  title: string;
  description: string;
  thumbnail_url: string;
  price: string;
};

function EditModal({
  course,
  onClose,
  onSaved,
}: {
  course: Course;
  onClose: () => void;
  onSaved: (updated: Partial<Course>) => void;
}) {
  const [form, setForm] = useState<EditForm>({
    title: course.title,
    description: (course as any).description ?? '',
    thumbnail_url: (course as any).thumbnail_url ?? '',
    price: String(course.price),
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const set = (k: keyof EditForm, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleThumbnailFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res: any = await adminApi.uploadImage(file, 'thumbnails');
      set('thumbnail_url', res.data.data.url);
    } catch {
      setError('Upload ảnh thất bại');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const body = {
        title: form.title,
        description: form.description || undefined,
        thumbnail_url: form.thumbnail_url || undefined,
        price: Number(form.price),
      };
      await adminApi.updateCourse(course.id, body);
      onSaved(body);
      onClose();
    } catch (err: unknown) {
      setError(
        (err as { response?: { data?: { error?: { message?: string } } } })
          ?.response?.data?.error?.message ?? 'Lưu thất bại',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Chỉnh sửa khóa học</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-xl leading-none">×</button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 px-6 py-4 space-y-4">
          <div>
            <label className="label">Tiêu đề *</label>
            <input className="input" value={form.title} required onChange={(e) => set('title', e.target.value)} />
          </div>

          <div>
            <label className="label">Thumbnail</label>
            <div className="flex gap-2">
              <input
                className="input text-sm flex-1"
                value={form.thumbnail_url}
                placeholder="https://... hoặc upload ảnh →"
                onChange={(e) => set('thumbnail_url', e.target.value)}
              />
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" id="course-thumb-upload"
                onChange={handleThumbnailFile} />
              <label htmlFor="course-thumb-upload"
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border cursor-pointer transition-colors shrink-0 ${uploading ? 'opacity-50 cursor-not-allowed' : 'border-indigo-200 bg-indigo-50 text-indigo-600 hover:bg-indigo-100'}`}>
                {uploading ? <Loader2 size={14} className="animate-spin" /> : <Camera size={14} />}
                {uploading ? 'Đang upload...' : 'Upload'}
              </label>
            </div>
            {form.thumbnail_url && (
              <img src={form.thumbnail_url} alt="preview"
                className="mt-2 h-28 w-full object-cover rounded-lg border border-gray-200" />
            )}
          </div>

          <div>
            <label className="label">Giá (VND) *</label>
            <input className="input" type="number" min="0" value={form.price} required
              onChange={(e) => set('price', e.target.value)} />
          </div>

          <div>
            <label className="label">Mô tả</label>
            <textarea className="input resize-none" rows={3} value={form.description}
              onChange={(e) => set('description', e.target.value)} />
          </div>

          {error && <p className="text-red-600 text-sm">{error}</p>}
        </form>

        <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-outline text-sm">Hủy</button>
          <button onClick={handleSubmit as unknown as React.MouseEventHandler} disabled={saving} className="btn-primary text-sm">
            {saving ? 'Đang lưu…' : 'Lưu thay đổi'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [showCodeRule, setShowCodeRule] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  useEffect(() => {
    adminApi.getCourses()
      .then((r) => setCourses(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const approve = async (id: string) => {
    setActionId(id);
    try {
      await adminApi.setCourseStatus(id, 'PUBLISHED');
      setCourses((c) => c.map((x) => x.id === id ? { ...x, status: 'PUBLISHED' } : x));
    } finally { setActionId(null); }
  };

  const reject = async (id: string) => {
    setActionId(id);
    try {
      await adminApi.setCourseStatus(id, 'DRAFT');
      setCourses((c) => c.map((x) => x.id === id ? { ...x, status: 'DRAFT' } : x));
    } finally { setActionId(null); }
  };

  const handleSaved = (id: string, updated: Partial<Course>) => {
    setCourses((c) => c.map((x) => x.id === id ? { ...x, ...updated } : x));
  };

  return (
    <div className="space-y-5">
      {editingCourse && (
        <EditModal
          course={editingCourse}
          onClose={() => setEditingCourse(null)}
          onSaved={(updated) => { handleSaved(editingCourse.id, updated); setEditingCourse(null); }}
        />
      )}

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Quản lý khóa học</h1>
        <button
          onClick={() => setShowCodeRule((v) => !v)}
          className="flex items-center gap-1.5 text-xs text-indigo-600 border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 rounded-lg px-3 py-1.5 font-medium transition-colors"
        >
          <ClipboardList size={13} /> Quy tắc mã {showCodeRule ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </button>
      </div>
      {showCodeRule && (
        <div className="text-xs text-gray-500 bg-gray-50 border border-gray-200 rounded-lg px-4 py-3">
          <p className="font-semibold text-gray-700 mb-1">Quy tắc mã khóa học</p>
          <p className="font-mono text-indigo-600 mb-2">BRS-{'{CATEGORY}'}-{'{NUMBER}'}</p>
          <div className="grid grid-cols-3 gap-x-6 gap-y-0.5">
            {[['REQ','Định nghĩa yêu cầu'],['BA','Phân tích nghiệp vụ'],['SD','Thiết kế hệ thống'],
              ['PM','Quản lý dự án'],['COM','Giao tiếp IT'],['QA','Kiểm thử'],
              ['DEV','Dev / DevOps'],['DB','Database'],['API','API Design']].map(([k,v]) => (
              <p key={k}><span className="font-mono text-indigo-600 w-12 inline-block">{k}</span> — {v}</p>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-12 bg-gray-100 rounded-xl animate-pulse" />)}</div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm" data-testid="courses-table">
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 text-left">Mã</th>
                <th className="px-4 py-3 text-left">Khóa học</th>
                <th className="px-4 py-3 text-left">Giảng viên</th>
                <th className="px-4 py-3 text-left">Giá</th>
                <th className="px-4 py-3 text-left">Trạng thái</th>
                <th className="px-4 py-3 text-left">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {courses.map((course) => {
                const st = STATUS[course.status] ?? { label: course.status, badge: 'badge-gray' };
                return (
                  <tr key={course.id} data-testid={`course-row-${course.id}`}>
                    <td className="px-4 py-3">
                      {course.code
                        ? <span className="font-mono text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded">{course.code}</span>
                        : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900 max-w-xs truncate">{course.title}</td>
                    <td className="px-4 py-3 text-gray-500">{course.instructor?.full_name ?? '—'}</td>
                    <td className="px-4 py-3">{course.price.toLocaleString('vi-VN')}₫</td>
                    <td className="px-4 py-3"><span className={st.badge}>{st.label}</span></td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => setEditingCourse(course)}
                          className="btn-outline text-xs py-1 px-2 flex items-center gap-1"
                          data-testid={`edit-course-${course.id}`}
                        >
                          <Pencil size={12} /> Sửa
                        </button>
                        {course.status === 'PENDING' && (
                          <>
                            <button
                              onClick={() => approve(course.id)}
                              disabled={actionId === course.id}
                              className="btn-primary text-xs py-1 px-3"
                              data-testid={`approve-course-${course.id}`}
                            >
                              Duyệt
                            </button>
                            <button
                              onClick={() => reject(course.id)}
                              disabled={actionId === course.id}
                              className="btn-danger text-xs py-1 px-3"
                            >
                              Từ chối
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

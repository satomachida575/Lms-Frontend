import { useEffect, useRef, useState } from 'react';
import { adminApi } from '@lms/api-client';
import { MapPin, Briefcase, BookOpen, Pencil, Trash2, Camera, Loader2 } from 'lucide-react';

// Strip /v1 suffix so static assets (uploads) resolve correctly
const API_STATIC = ((import.meta as any).env?.VITE_API_URL ?? 'http://localhost:3000/v1').replace(/\/v1$/, '');

function toImgUrl(url: string | null): string | null {
  if (!url) return null;
  if (url.startsWith('http')) return url; // already absolute (legacy rows)
  return `${API_STATIC}${url}`;
}

interface InstructorProfile {
  job_title: string | null;
  location: string | null;
  years_experience: number | null;
  bio: string | null;
  website_url: string | null;
  linkedin_url: string | null;
  facebook_url: string | null;
}

interface Instructor {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  is_active: boolean;
  courses_count: number;
  instructor_profile: InstructorProfile | null;
}

type ModalMode = 'edit' | 'create' | null;

interface EditForm {
  full_name: string;
  avatar_url: string;
  job_title: string;
  location: string;
  years_experience: string;
  bio: string;
  website_url: string;
  linkedin_url: string;
  facebook_url: string;
}

interface CreateForm extends EditForm {
  email: string;
  password: string;
}

function emptyCreate(): CreateForm {
  return { full_name: '', email: '', password: '', avatar_url: '', job_title: '', location: '', years_experience: '', bio: '', website_url: '', linkedin_url: '', facebook_url: '' };
}

function fromInstructor(ins: Instructor): EditForm {
  const p = ins.instructor_profile;
  return {
    full_name: ins.full_name,
    avatar_url: ins.avatar_url ?? '',
    job_title: p?.job_title ?? '',
    location: p?.location ?? '',
    years_experience: p?.years_experience?.toString() ?? '',
    bio: p?.bio ?? '',
    website_url: p?.website_url ?? '',
    linkedin_url: p?.linkedin_url ?? '',
    facebook_url: p?.facebook_url ?? '',
  };
}

function initial(name: string) {
  return name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
}

const COLORS = ['#6366f1', '#f59e0b', '#3b82f6', '#8b5cf6', '#10b981', '#ef4444'];

export function InstructorsPage() {
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<ModalMode>(null);
  const [editing, setEditing] = useState<Instructor | null>(null);
  const [form, setForm] = useState<CreateForm>(emptyCreate());
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    adminApi.getInstructors()
      .then((r: any) => setInstructors(r.data.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const openCreate = () => { setMode('create'); setEditing(null); setForm(emptyCreate()); setError(null); };
  const openEdit = (ins: Instructor) => { setMode('edit'); setEditing(ins); setForm({ ...fromInstructor(ins), email: ins.email, password: '' }); setError(null); };
  const closeModal = () => { setMode(null); setEditing(null); setError(null); };

  const set = (key: keyof CreateForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploading(true);
    try {
      const res: any = await adminApi.uploadInstructorAvatar(editing.id, file);
      // Store relative path (/uploads/avatars/...) so URL stays valid regardless of host
      setForm((f) => ({ ...f, avatar_url: res.data.data.url }));
    } catch {
      setError('Upload ảnh thất bại');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const save = async () => {
    setSaving(true); setError(null);
    try {
      if (mode === 'create') {
        const res: any = await adminApi.createInstructor({
          full_name: form.full_name,
          email: form.email,
          password: form.password,
          job_title: form.job_title || null,
          location: form.location || null,
          years_experience: form.years_experience ? parseInt(form.years_experience, 10) : null,
          bio: form.bio || null,
        });
        setInstructors((list) => [...list, res.data.data]);
      } else if (mode === 'edit' && editing) {
        const res: any = await adminApi.updateInstructor(editing.id, {
          full_name: form.full_name || undefined,
          avatar_url: form.avatar_url || null,
          job_title: form.job_title || null,
          location: form.location || null,
          years_experience: form.years_experience ? parseInt(form.years_experience, 10) : null,
          bio: form.bio || null,
          website_url: form.website_url || null,
          linkedin_url: form.linkedin_url || null,
          facebook_url: form.facebook_url || null,
        });
        setInstructors((list) => list.map((x) => x.id === editing.id ? res.data.data : x));
      }
      closeModal();
    } catch (err: any) {
      setError(err?.response?.data?.error?.message ?? 'Lỗi lưu dữ liệu');
    } finally { setSaving(false); }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await adminApi.deleteInstructor(deleteId);
      setInstructors((list) => list.filter((x) => x.id !== deleteId));
    } catch (err: any) {
      alert(err?.response?.data?.error?.message ?? 'Lỗi xóa');
    } finally { setDeleteId(null); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Quản lý giảng viên</h1>
        <button onClick={openCreate} className="btn-primary text-sm px-4 py-2">+ Thêm giảng viên</button>
      </div>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 2 }).map((_, i) => <div key={i} className="h-28 bg-gray-100 rounded-xl animate-pulse" />)}</div>
      ) : (
        <div className="grid gap-4">
          {instructors.map((ins, i) => {
            const p = ins.instructor_profile;
            return (
              <div key={ins.id} className="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-5">
                {toImgUrl(ins.avatar_url) ? (
                  <img src={toImgUrl(ins.avatar_url)!} alt={ins.full_name} className="w-16 h-16 rounded-full object-cover shrink-0" />
                ) : (
                  <div className="w-16 h-16 rounded-full flex items-center justify-center text-lg font-bold text-white shrink-0"
                    style={{ backgroundColor: COLORS[i % COLORS.length] }}>
                    {initial(ins.full_name)}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-bold text-gray-900">{ins.full_name}</p>
                      <p className="text-sm text-gray-500">{ins.email}</p>
                      {p?.job_title && <p className="text-sm text-indigo-600 font-medium mt-0.5">{p.job_title}</p>}
                      <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-gray-500">
                        {p?.location && <span className="flex items-center gap-1"><MapPin size={12} />{p.location}</span>}
                        {p?.years_experience != null && <span className="flex items-center gap-1"><Briefcase size={12} />{p.years_experience} năm kinh nghiệm</span>}
                        <span className="flex items-center gap-1"><BookOpen size={12} />{ins.courses_count} khoá học</span>
                      </div>
                      {p?.bio && <p className="mt-2 text-sm text-gray-600 line-clamp-2">{p.bio}</p>}
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button onClick={() => openEdit(ins)}
                        className="flex items-center gap-1.5 text-sm text-indigo-600 border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 rounded-lg px-3 py-1.5 font-medium transition-colors">
                        <Pencil size={14} /> Sửa
                      </button>
                      <button onClick={() => setDeleteId(ins.id)}
                        className="flex items-center gap-1.5 text-sm text-red-600 border border-red-200 bg-red-50 hover:bg-red-100 rounded-lg px-3 py-1.5 font-medium transition-colors">
                        <Trash2 size={14} /> Xóa
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {instructors.length === 0 && <p className="text-center py-12 text-gray-400">Chưa có giảng viên. Nhấn "+ Thêm giảng viên" để tạo.</p>}
        </div>
      )}

      {/* Create / Edit Modal */}
      {mode && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={closeModal}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-bold text-gray-900">{mode === 'create' ? 'Thêm giảng viên' : 'Sửa hồ sơ giảng viên'}</h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
            </div>
            <div className="p-6 space-y-4">
              {/* Create-only fields */}
              {mode === 'create' && (
                <>
                  <Field label="Email *" type="email" value={form.email} onChange={set('email')} />
                  <Field label="Mật khẩu * (tối thiểu 8 ký tự, có chữ hoa và số)" type="password" value={form.password} onChange={set('password')} />
                </>
              )}
              <Field label="Họ tên *" value={form.full_name} onChange={set('full_name')} />
              {mode === 'edit' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Ảnh đại diện</label>
                  <div className="flex items-center gap-4">
                    {form.avatar_url ? (
                      <img src={toImgUrl(form.avatar_url)!} alt="avatar" className="w-16 h-16 rounded-full object-cover border border-gray-200"
                        onError={(e) => (e.currentTarget.style.display = 'none')} />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-500 text-xs font-medium">
                        Chưa có
                      </div>
                    )}
                    <div className="flex-1">
                      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarFile}
                        className="hidden" id="avatar-upload" />
                      <label htmlFor="avatar-upload"
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border cursor-pointer transition-colors ${uploading ? 'opacity-50 cursor-not-allowed' : 'border-indigo-200 bg-indigo-50 text-indigo-600 hover:bg-indigo-100'}`}>
                        {uploading ? <><Loader2 size={14} className="animate-spin" /> Đang upload...</> : <><Camera size={14} /> Chọn ảnh</>}
                      </label>
                      <p className="text-xs text-gray-400 mt-1">JPG, PNG, GIF — tối đa 2MB</p>
                    </div>
                  </div>
                  {form.avatar_url && (
                    <div className="mt-2 flex items-center gap-2">
                      <input type="url" value={form.avatar_url} onChange={set('avatar_url')}
                        placeholder="hoặc nhập URL trực tiếp"
                        className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-xs text-gray-500 focus:outline-none focus:ring-1 focus:ring-indigo-400" />
                      <button type="button" onClick={() => setForm((f) => ({ ...f, avatar_url: '' }))}
                        className="text-xs text-red-400 hover:text-red-600">Xóa</button>
                    </div>
                  )}
                </div>
              )}
              <Field label="Chức danh (vd: Bridge System Engineer)" value={form.job_title} onChange={set('job_title')} />
              <Field label="Địa điểm (vd: Tokyo, Japan)" value={form.location} onChange={set('location')} />
              <Field label="Số năm kinh nghiệm" type="number" value={form.years_experience} onChange={set('years_experience')} />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Giới thiệu (Bio)</label>
                <textarea rows={3} value={form.bio} onChange={set('bio')}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none" />
              </div>
              {mode === 'edit' && (
                <>
                  <Field label="Website URL" type="url" value={form.website_url} onChange={set('website_url')} />
                  <Field label="LinkedIn URL" type="url" value={form.linkedin_url} onChange={set('linkedin_url')} />
                  <Field label="Facebook URL" type="url" value={form.facebook_url} onChange={set('facebook_url')} />
                </>
              )}
              {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
            </div>
            <div className="p-6 border-t border-gray-100 flex gap-3 justify-end">
              <button onClick={closeModal} className="px-4 py-2 rounded-lg text-sm text-gray-600 border border-gray-200 hover:bg-gray-50">Huỷ</button>
              <button onClick={save} disabled={saving}
                className="px-5 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50">
                {saving ? 'Đang lưu...' : mode === 'create' ? 'Tạo giảng viên' : 'Lưu'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4">
            <h2 className="font-bold text-gray-900">Xác nhận xóa</h2>
            <p className="text-sm text-gray-600">Giảng viên sẽ bị xóa (soft delete). Các khoá học liên quan vẫn giữ nguyên.</p>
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

function Field({ label, value, onChange, type = 'text' }: {
  label: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; type?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input type={type} value={value} onChange={onChange}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
    </div>
  );
}

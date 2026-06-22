import { useEffect, useRef, useState } from 'react';
import { adminApi } from '@lms/api-client';
import type { BlogPost } from '@lms/api-client';
import { Star, Camera, Loader2 } from 'lucide-react';

type FormState = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  thumbnail_url: string;
  tags: string;
  is_featured: boolean;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
};

const EMPTY_FORM: FormState = {
  title: '', slug: '', excerpt: '', content: '',
  thumbnail_url: '', tags: '', is_featured: false, status: 'PUBLISHED',
};

function toSlug(title: string) {
  return title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') + '-' + Date.now();
}

// ── Edit/Create modal ──────────────────────────────────────────────────────────

function PostModal({
  post,
  onClose,
  onSaved,
}: {
  post: BlogPost | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isEdit = post !== null;
  const [form, setForm] = useState<FormState>(
    post
      ? {
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt ?? '',
          content: post.content,
          thumbnail_url: post.thumbnail_url ?? '',
          tags: post.tags.join(', '),
          is_featured: post.is_featured,
          status: post.status === 'ARCHIVED' ? 'ARCHIVED' : post.status,
        }
      : EMPTY_FORM,
  );
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const set = (k: keyof FormState, v: string | boolean) =>
    setForm((f) => ({ ...f, [k]: v }));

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
    const tags = form.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const slug = form.slug || toSlug(form.title);
    const payload = {
      title: form.title,
      slug,
      excerpt: form.excerpt || undefined,
      content: form.content,
      thumbnail_url: form.thumbnail_url || undefined,
      tags,
      is_featured: form.is_featured,
      status: form.status,
    };
    try {
      if (isEdit) {
        await adminApi.updateBlogPost(post!.id, payload);
      } else {
        await adminApi.createBlogPost(payload);
      }
      onSaved();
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
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">
            {isEdit ? 'Chỉnh sửa bài viết' : 'Tạo bài viết mới'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-xl leading-none">×</button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 px-6 py-4 space-y-4">
          {/* Title */}
          <div>
            <label className="label">Tiêu đề *</label>
            <input className="input" value={form.title} required
              onChange={(e) => set('title', e.target.value)} />
          </div>

          {/* Slug */}
          <div>
            <label className="label">Slug <span className="text-gray-400 font-normal">(để trống → tự tạo)</span></label>
            <input className="input font-mono text-sm" value={form.slug} placeholder="ten-bai-viet"
              onChange={(e) => set('slug', e.target.value)} />
          </div>

          {/* Thumbnail */}
          <div>
            <label className="label">Thumbnail</label>
            <div className="flex gap-2">
              <input className="input text-sm flex-1" value={form.thumbnail_url} placeholder="https://... hoặc upload ảnh →"
                onChange={(e) => set('thumbnail_url', e.target.value)} />
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" id="blog-thumb-upload"
                onChange={handleThumbnailFile} />
              <label htmlFor="blog-thumb-upload"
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

          {/* Tags */}
          <div>
            <label className="label">Tags <span className="text-gray-400 font-normal">(phân cách bởi dấu phẩy)</span></label>
            <input className="input" value={form.tags} placeholder="IT, AI, Business"
              onChange={(e) => set('tags', e.target.value)} />
          </div>

          {/* Excerpt */}
          <div>
            <label className="label">Tóm tắt</label>
            <textarea className="input resize-none" rows={2} value={form.excerpt}
              onChange={(e) => set('excerpt', e.target.value)} />
          </div>

          {/* Content */}
          <div>
            <label className="label">Nội dung (Markdown) *</label>
            <textarea className="input font-mono text-sm resize-y" rows={10} value={form.content} required
              onChange={(e) => set('content', e.target.value)} />
          </div>

          {/* Status + Featured row */}
          <div className="flex items-center gap-6">
            <div>
              <label className="label">Trạng thái</label>
              <select className="input w-auto" value={form.status}
                onChange={(e) => set('status', e.target.value as FormState['status'])}>
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
            <label className="flex items-center gap-2 cursor-pointer mt-5">
              <input type="checkbox" checked={form.is_featured}
                onChange={(e) => set('is_featured', e.target.checked)}
                className="w-4 h-4 accent-primary-500" />
              <span className="text-sm font-medium text-gray-700">Nổi bật (featured)</span>
            </label>
          </div>

          {error && <p className="text-red-600 text-sm">{error}</p>}
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-outline text-sm">Hủy</button>
          <button onClick={handleSubmit as unknown as React.MouseEventHandler}
            disabled={saving} className="btn-primary text-sm">
            {saving ? 'Đang lưu…' : isEdit ? 'Lưu thay đổi' : 'Tạo bài viết'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalPost, setModalPost] = useState<BlogPost | null | 'new'>(undefined as unknown as null);
  const [showModal, setShowModal] = useState(false);

  const fetchPosts = () => {
    setLoading(true);
    adminApi
      .getBlogPosts()
      .then((r: { data: { data: BlogPost[] } }) => setPosts(r.data.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPosts(); }, []);

  const openCreate = () => { setModalPost(null); setShowModal(true); };
  const openEdit = (p: BlogPost) => { setModalPost(p); setShowModal(true); };
  const closeModal = () => setShowModal(false);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Xác nhận xóa bài viết?')) return;
    await adminApi.deleteBlogPost(id).catch(() => {});
    fetchPosts();
  };

  const toggleStatus = async (post: BlogPost) => {
    const newStatus = post.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    await adminApi.updateBlogPost(post.id, { status: newStatus }).catch(() => {});
    fetchPosts();
  };

  return (
    <div className="space-y-5">
      {/* Modal */}
      {showModal && (
        <PostModal
          post={modalPost as BlogPost | null}
          onClose={closeModal}
          onSaved={fetchPosts}
        />
      )}

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Blog</h1>
        <button onClick={openCreate} className="btn-primary text-sm" data-testid="create-post-btn">
          + Tạo bài viết
        </button>
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <p className="text-center text-gray-500 py-10">Chưa có bài viết nào.</p>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm" data-testid="blog-table">
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 text-left">Tiêu đề</th>
                <th className="px-4 py-3 text-left">Tags</th>
                <th className="px-4 py-3 text-left">Trạng thái</th>
                <th className="px-4 py-3 text-left">Featured</th>
                <th className="px-4 py-3 text-left">Ngày đăng</th>
                <th className="px-4 py-3 text-left">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {posts.map((post) => (
                <tr key={post.id} className="hover:bg-gray-50" data-testid={`post-row-${post.id}`}>
                  <td className="px-4 py-3 font-medium text-gray-900 max-w-xs">
                    <p className="truncate">{post.title}</p>
                    <p className="text-xs text-gray-400 font-mono truncate">{post.slug}</p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {(post.tags ?? []).map((t) => (
                        <span key={t} className="bg-gray-100 text-gray-600 text-[11px] font-medium px-1.5 py-0.5 rounded">
                          {t}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={post.status === 'PUBLISHED' ? 'badge-green' : 'badge-gray'}>
                      {post.status === 'PUBLISHED' ? 'Published' : post.status === 'ARCHIVED' ? 'Archived' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {post.is_featured ? <Star size={15} className="text-amber-500 fill-amber-500 mx-auto" /> : <span className="text-gray-300">—</span>}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {post.published_at ? new Date(post.published_at).toLocaleDateString('vi-VN') : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5">
                      <button onClick={() => openEdit(post)}
                        className="btn-outline text-xs py-1 px-2" data-testid={`edit-post-${post.id}`}>
                        Sửa
                      </button>
                      <button onClick={() => toggleStatus(post)}
                        className="btn-outline text-xs py-1 px-2" data-testid={`toggle-post-${post.id}`}>
                        {post.status === 'PUBLISHED' ? 'Ẩn' : 'Publish'}
                      </button>
                      <button onClick={() => handleDelete(post.id)}
                        className="btn-danger text-xs py-1 px-2" data-testid={`delete-post-${post.id}`}>
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

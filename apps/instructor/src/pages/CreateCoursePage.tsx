import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { instructorApi, coursesApi } from '@lms/api-client';

export function CreateCoursePage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [form, setForm] = useState({ title: '', description: '', category_id: '', price: '', level: 'BEGINNER' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    coursesApi.getCategories().then((r) => setCategories(r.data.data ?? [])).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.category_id) { setError('Vui lòng chọn danh mục.'); return; }
    const price = parseInt(form.price, 10);
    if (!price || price < 0) { setError('Giá không hợp lệ.'); return; }
    setLoading(true);
    setError('');
    try {
      const res = await instructorApi.createCourse({
        title: form.title,
        description: form.description,
        category_id: form.category_id,
        price,
        level: form.level,
      });
      navigate(`/courses/${res.data.data.id}/lessons`);
    } catch (err: unknown) {
      setError((err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error?.message ?? 'Tạo khóa học thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Tạo khóa học mới</h1>
      <form onSubmit={handleSubmit} className="card space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tiêu đề *</label>
          <input
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            required
            data-testid="course-title"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả *</label>
          <textarea
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            rows={4}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            required
            data-testid="course-description"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Danh mục *</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              value={form.category_id}
              onChange={(e) => setForm((f) => ({ ...f, category_id: e.target.value }))}
              data-testid="course-category"
            >
              <option value="">Chọn danh mục</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Cấp độ</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              value={form.level}
              onChange={(e) => setForm((f) => ({ ...f, level: e.target.value }))}
              data-testid="course-level"
            >
              <option value="BEGINNER">Cơ bản</option>
              <option value="INTERMEDIATE">Trung cấp</option>
              <option value="ADVANCED">Nâng cao</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Giá (VNĐ) *</label>
          <input
            type="number"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            value={form.price}
            onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
            min={0}
            required
            data-testid="course-price"
          />
        </div>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <div className="flex gap-3">
          <button type="submit" className="btn-primary" disabled={loading} data-testid="create-course-submit">
            {loading ? 'Đang tạo...' : 'Tạo khóa học'}
          </button>
          <button type="button" onClick={() => navigate('/courses')} className="btn-outline">Hủy</button>
        </div>
      </form>
    </div>
  );
}

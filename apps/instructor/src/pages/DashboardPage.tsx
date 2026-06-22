import { useEffect, useState } from 'react';
import { instructorApi } from '@lms/api-client';

interface DashboardData {
  total_courses: number;
  total_students: number;
  total_revenue: number;
  recent_orders: Array<{ course_title?: string; amount?: number; date?: string }>;
}

export function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    instructorApi.getDashboard()
      .then((r) => setData(r.data.data as DashboardData))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-gray-400">Đang tải...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <p className="text-sm text-gray-500">Khóa học</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{data?.total_courses ?? 0}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-500">Học viên</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{data?.total_students ?? 0}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-500">Doanh thu</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">
            {(data?.total_revenue ?? 0).toLocaleString('vi-VN')}₫
          </p>
        </div>
      </div>

      {data?.recent_orders && data.recent_orders.length > 0 && (
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-3">Đơn hàng gần đây</h2>
          <div className="space-y-2">
            {data.recent_orders.slice(0, 10).map((o, i) => (
              <div key={i} className="flex justify-between text-sm py-2 border-b border-gray-100 last:border-0">
                <span className="text-gray-700">{(o as { course_title?: string }).course_title ?? '—'}</span>
                <span className="font-medium">{((o as { amount?: number }).amount ?? 0).toLocaleString('vi-VN')}₫</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

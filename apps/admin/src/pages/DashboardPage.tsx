import { useEffect, useState } from 'react';
import { adminApi } from '@lms/api-client';
import { Users, BookOpen, Banknote, ShoppingCart, GraduationCap } from 'lucide-react';

interface Stats {
  total_users: number;
  total_courses: number;
  total_revenue: number;
  total_orders: number;
  total_instructors: number;
}

export function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getStats()
      .then((r) => setStats(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const cards = stats
    ? [
        { label: 'Tổng người dùng', value: stats.total_users.toLocaleString('vi-VN'), icon: Users, color: 'text-indigo-500' },
        { label: 'Tổng khóa học', value: stats.total_courses.toLocaleString('vi-VN'), icon: BookOpen, color: 'text-emerald-500' },
        { label: 'Tổng Mentor', value: stats.total_instructors.toLocaleString('vi-VN'), icon: GraduationCap, color: 'text-purple-500' },
        { label: 'Doanh thu', value: `${stats.total_revenue.toLocaleString('vi-VN')}₫`, icon: Banknote, color: 'text-amber-500' },
        { label: 'Tổng đơn hàng', value: stats.total_orders.toLocaleString('vi-VN'), icon: ShoppingCart, color: 'text-blue-500' },
      ]
    : [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-28 bg-gray-100 rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4" data-testid="stats-grid">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.label} className="card text-center">
                <div className={`flex justify-center mb-2 ${c.color}`}><Icon size={32} /></div>
                <p className="text-2xl font-bold text-gray-900" data-testid={`stat-${c.label}`}>{c.value}</p>
                <p className="text-sm text-gray-500 mt-1">{c.label}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

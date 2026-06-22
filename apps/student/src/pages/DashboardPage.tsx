import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { studentApi } from '@lms/api-client';
import type { Enrollment } from '@lms/api-client';
import { useAuth } from '../store/auth';

export function DashboardPage() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentApi.getEnrollments()
      .then((r) => setEnrollments(r.data.data.slice(0, 4)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const inProgress = enrollments.filter((e) => e.progress_percentage < 100);
  const completed = enrollments.filter((e) => e.progress_percentage >= 100);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Xin chào, {user?.full_name}! 👋</h1>
        <p className="text-gray-500 mt-1">Tiếp tục hành trình học tập của bạn.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Đang học', value: inProgress.length, color: 'blue' },
          { label: 'Hoàn thành', value: completed.length, color: 'green' },
          { label: 'Tổng khóa học', value: enrollments.length, color: 'purple' },
        ].map((s) => (
          <div key={s.label} className="card text-center">
            <p className="text-3xl font-bold text-gray-900">{s.value}</p>
            <p className="text-sm text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Continue learning */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">Tiếp tục học</h2>
          <Link to="/my-courses" className="text-sm text-primary-600 hover:underline">Xem tất cả</Link>
        </div>
        {loading ? (
          <div className="space-y-3">{Array.from({ length: 2 }).map((_, i) => <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />)}</div>
        ) : inProgress.length === 0 ? (
          <div className="card text-center py-10 text-gray-500">
            <p className="text-2xl mb-2">📚</p>
            <p>Bạn chưa đăng ký khóa học nào.</p>
            <a href={import.meta.env.VITE_LANDING_URL || 'http://localhost:3001/courses'} className="btn-primary mt-4 inline-block">
              Khám phá khóa học
            </a>
          </div>
        ) : (
          <div className="space-y-3" data-testid="continue-learning">
            {inProgress.map((e) => (
              <div key={e.id} className="card flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{e.course?.title ?? '—'}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary-500 rounded-full"
                        style={{ width: `${e.progress_percentage}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-500 shrink-0">{e.progress_percentage}%</span>
                  </div>
                </div>
                <Link
                  to={`/course/${e.course?.slug}/learn`}
                  className="btn-primary shrink-0"
                  data-testid="continue-btn"
                >
                  Tiếp tục
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

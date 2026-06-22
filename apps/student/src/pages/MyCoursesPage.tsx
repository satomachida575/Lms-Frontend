import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { studentApi } from '@lms/api-client';
import type { Enrollment } from '@lms/api-client';

export function MyCoursesPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentApi.getEnrollments()
      .then((r) => setEnrollments(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Khóa học của tôi</h1>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-36 bg-gray-100 rounded-xl animate-pulse" />)}
        </div>
      ) : enrollments.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <p className="text-3xl mb-3">📭</p>
          <p>Bạn chưa đăng ký khóa học nào.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="my-courses-grid">
          {enrollments.map((e) => (
            <div key={e.id} className="card space-y-3">
              <div>
                <p className="font-semibold text-gray-900 line-clamp-2" data-testid="enrolled-course-title">
                  {e.course?.title ?? '—'}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-primary-500 rounded-full" style={{ width: `${e.progress_percent ?? e.progress_percentage ?? 0}%` }} />
                  </div>
                  <span className="text-sm font-medium text-gray-700" data-testid="progress-pct">
                    {e.progress_percent ?? e.progress_percentage ?? 0}%
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <Link
                  to={`/course/${e.course?.slug}/learn`}
                  className="btn-primary flex-1 text-center"
                  data-testid="go-to-player"
                >
                  {(e.progress_percent ?? e.progress_percentage ?? 0) > 0 ? 'Tiếp tục học' : 'Bắt đầu học'}
                </Link>
                {(e.progress_percent ?? e.progress_percentage ?? 0) === 100 && (
                  <span className="btn-outline flex-1 text-center text-green-600 border-green-300">✅ Hoàn thành</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { instructorApi } from '@lms/api-client';
import type { InstructorCourse } from '@lms/api-client';

const STATUS: Record<string, { label: string; badge: string }> = {
  DRAFT: { label: 'Bản nháp', badge: 'badge-gray' },
  PENDING_REVIEW: { label: 'Chờ duyệt', badge: 'badge-yellow' },
  PUBLISHED: { label: 'Đã xuất bản', badge: 'badge-green' },
  ARCHIVED: { label: 'Lưu trữ', badge: 'badge-gray' },
};

export function CoursesPage() {
  const [courses, setCourses] = useState<InstructorCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<string | null>(null);

  const fetchCourses = () => {
    setLoading(true);
    instructorApi.getMyCourses()
      .then((r) => setCourses(r.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCourses(); }, []);

  const handleSubmit = async (id: string) => {
    setSubmitting(id);
    try {
      await instructorApi.submitForReview(id);
      fetchCourses();
    } finally {
      setSubmitting(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Khóa học của tôi</h1>
        <Link to="/courses/new" className="btn-primary text-sm">+ Tạo khóa học</Link>
      </div>

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}</div>
      ) : courses.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-5xl mb-4">📚</p>
          <p className="text-gray-500 mb-4">Bạn chưa có khóa học nào.</p>
          <Link to="/courses/new" className="btn-primary">Tạo khóa học đầu tiên</Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {courses.map((course) => {
            const st = STATUS[course.status] ?? { label: course.status, badge: 'badge-gray' };
            return (
              <div key={course.id} className="card flex items-center gap-4" data-testid={`course-${course.id}`}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900 truncate">{course.title}</h3>
                    <span className={st.badge}>{st.label}</span>
                  </div>
                  <p className="text-sm text-gray-500">
                    {course.price.toLocaleString('vi-VN')}₫ · {course.level}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={`/courses/${course.id}/lessons`}
                    className="btn-outline text-xs py-1.5 px-3"
                    data-testid={`manage-lessons-${course.id}`}
                  >
                    Quản lý bài học
                  </Link>
                  {course.status === 'DRAFT' && (
                    <button
                      onClick={() => handleSubmit(course.id)}
                      disabled={submitting === course.id}
                      className="btn-primary text-xs py-1.5 px-3"
                      data-testid={`submit-course-${course.id}`}
                    >
                      {submitting === course.id ? 'Đang gửi...' : 'Gửi duyệt'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

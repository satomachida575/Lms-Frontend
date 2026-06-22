import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { studentApi } from '@lms/api-client';
import type { EnrollmentDetail, LessonProgress } from '@lms/api-client';

type SectionWithLessons = EnrollmentDetail['enrollment']['sections'][number];
type LessonItem = SectionWithLessons['lessons'][number];

export function CoursePlayerPage() {
  const { slug } = useParams<{ slug: string }>();

  const [enrollmentId, setEnrollmentId] = useState<string | null>(null);
  const [sections, setSections] = useState<SectionWithLessons[]>([]);
  const [courseTitle, setCourseTitle] = useState('');
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [lessonData, setLessonData] = useState<LessonItem & { content?: string | null } | null>(null);
  const [progressMap, setProgressMap] = useState<Record<string, LessonProgress>>({});
  const [loading, setLoading] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const saveTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  // Load enrollment for this course slug
  useEffect(() => {
    if (!slug) return;
    studentApi.getEnrollments().then((r) => {
      const enrollment = r.data.data.find((e) => e.course.slug === slug);
      if (!enrollment) return;
      setEnrollmentId(enrollment.id);
      // Load full detail (sections + progress)
      return studentApi.getEnrollmentDetail(enrollment.id).then((dr) => {
        const detail = dr.data.data;
        setSections(detail.enrollment.sections);
        setCourseTitle(detail.enrollment.course.title);
        // Build progress map keyed by lesson_id
        const map: Record<string, LessonProgress> = {};
        for (const p of detail.lesson_progress) map[p.lesson_id] = p;
        setProgressMap(map);
        // Auto-select first lesson
        const first = detail.enrollment.sections[0]?.lessons[0];
        if (first) setActiveLessonId(first.id);
      });
    }).finally(() => setLoading(false));
  }, [slug]);

  // Load lesson content when active lesson changes
  useEffect(() => {
    if (!activeLessonId) return;
    studentApi.getLesson(activeLessonId).then((r) => {
      setLessonData(r.data.data as LessonItem & { content?: string | null });
    });
  }, [activeLessonId]);

  // Resume video at saved position
  useEffect(() => {
    const pos = activeLessonId ? progressMap[activeLessonId]?.last_position_seconds : 0;
    if (videoRef.current && pos && pos > 0) {
      videoRef.current.currentTime = pos;
    }
  }, [lessonData, activeLessonId, progressMap]);

  // Auto-save progress every 5s
  const saveProgress = useCallback(async () => {
    if (!activeLessonId || !enrollmentId || !videoRef.current) return;
    const pos = Math.floor(videoRef.current.currentTime);
    if (pos === 0) return;
    await studentApi.updateLessonProgress(activeLessonId, {
      enrollment_id: enrollmentId,
      last_position_seconds: pos,
    }).catch(() => {});
  }, [activeLessonId, enrollmentId]);

  useEffect(() => {
    saveTimer.current = setInterval(saveProgress, 5000);
    return () => { if (saveTimer.current) clearInterval(saveTimer.current); };
  }, [saveProgress]);

  const markCompleted = async () => {
    if (!activeLessonId || !enrollmentId) return;
    await studentApi.updateLessonProgress(activeLessonId, {
      enrollment_id: enrollmentId,
      is_completed: true,
    });
    setProgressMap((m) => ({
      ...m,
      [activeLessonId]: { ...m[activeLessonId], is_completed: true, lesson_id: activeLessonId, last_position_seconds: m[activeLessonId]?.last_position_seconds ?? 0, completed_at: new Date().toISOString() },
    }));
  };

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Đang tải...</div>;
  if (!enrollmentId) return (
    <div className="text-center py-16">
      <p className="text-gray-500">Bạn chưa đăng ký khóa học này.</p>
      <Link to="/my-courses" className="btn-primary mt-4 inline-block">Về My Courses</Link>
    </div>
  );

  const allLessons = sections.flatMap((s) => s.lessons);
  const currentIdx = allLessons.findIndex((l) => l.id === activeLessonId);
  const nextLesson = allLessons[currentIdx + 1] ?? null;
  const activeProgress = activeLessonId ? progressMap[activeLessonId] : null;

  return (
    <div>
      <h1 className="text-lg font-semibold text-gray-900 mb-4 truncate">{courseTitle}</h1>
      <div className="flex gap-6">
        {/* Sidebar */}
        <aside className="w-64 shrink-0">
          <div className="space-y-3">
            {sections.map((section) => (
              <div key={section.id}>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-2 py-1">{section.title}</p>
                {section.lessons.map((lesson) => {
                  const prog = progressMap[lesson.id];
                  return (
                    <button
                      key={lesson.id}
                      onClick={() => setActiveLessonId(lesson.id)}
                      className={`w-full text-left flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                        lesson.id === activeLessonId ? 'bg-primary-50 text-primary-700 font-medium' : 'text-gray-600 hover:bg-gray-50'
                      }`}
                      data-testid={`lesson-btn-${lesson.id}`}
                    >
                      <span className="text-base shrink-0">
                        {prog?.is_completed ? '✅' : lesson.lesson_type === 'VIDEO' ? '🎬' : lesson.lesson_type === 'QUIZ' ? '📝' : '📄'}
                      </span>
                      <span className="flex-1 truncate">{lesson.title}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </aside>

        {/* Main */}
        <div className="flex-1 min-w-0 space-y-4">
          {lessonData ? (
            <>
              <h2 className="text-xl font-bold text-gray-900" data-testid="lesson-title">{lessonData.title}</h2>

              {lessonData.lesson_type === 'VIDEO' && lessonData.video_url && (
                <div className="rounded-xl overflow-hidden bg-black">
                  <video
                    ref={videoRef}
                    src={lessonData.video_url}
                    controls
                    className="w-full max-h-[480px]"
                    data-testid="video-player"
                    onPause={saveProgress}
                    onEnded={() => { saveProgress(); markCompleted(); }}
                  />
                </div>
              )}

              {lessonData.lesson_type === 'VIDEO' && !lessonData.video_url && (
                <div className="rounded-xl bg-gray-900 text-white text-center py-24">
                  <p className="text-5xl mb-4">🎬</p>
                  <p className="text-gray-400">Video chưa được tải lên</p>
                </div>
              )}

              {lessonData.lesson_type === 'DOCUMENT' && lessonData.content && (
                <div className="card prose max-w-none" data-testid="lesson-content">
                  <div dangerouslySetInnerHTML={{ __html: lessonData.content }} />
                </div>
              )}

              {lessonData.lesson_type === 'QUIZ' && (
                <div className="card text-center py-8">
                  <p className="text-4xl mb-3">📝</p>
                  <p className="text-gray-600 mb-4">Bài kiểm tra — chọn đáp án và nộp bài</p>
                  <Link
                    to={`/course/${slug}/quiz?lessonId=${lessonData.id}&enrollmentId=${enrollmentId}`}
                    className="btn-primary"
                    data-testid="go-to-quiz"
                  >
                    Làm bài kiểm tra
                  </Link>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <div>
                  {activeProgress?.is_completed ? (
                    <span className="text-green-600 text-sm font-medium">✅ Đã hoàn thành</span>
                  ) : (
                    <button onClick={markCompleted} className="btn-outline text-sm" data-testid="mark-complete">
                      Đánh dấu hoàn thành
                    </button>
                  )}
                </div>
                {nextLesson && (
                  <button
                    onClick={() => setActiveLessonId(nextLesson.id)}
                    className="btn-primary text-sm"
                    data-testid="next-lesson"
                  >
                    Bài tiếp theo →
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="text-center py-16 text-gray-400">Chọn bài học để bắt đầu</div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { instructorApi } from '@lms/api-client';
import type { InstructorCourse } from '@lms/api-client';

type Section = NonNullable<InstructorCourse['sections']>[number];
type Lesson = Section['lessons'][number];

export function LessonsPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const [course, setCourse] = useState<InstructorCourse | null>(null);
  const [loading, setLoading] = useState(true);
  const [addingSection, setAddingSection] = useState(false);
  const [newSectionTitle, setNewSectionTitle] = useState('');
  const [addingLesson, setAddingLesson] = useState<string | null>(null); // sectionId
  const [newLesson, setNewLesson] = useState({ title: '', lesson_type: 'VIDEO', is_preview: false });
  const [editingLesson, setEditingLesson] = useState<string | null>(null); // lessonId
  const [videoUrl, setVideoUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchCourse = () => {
    if (!courseId) return;
    instructorApi.getCourse(courseId)
      .then((r) => setCourse(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCourse(); }, [courseId]);

  const handleAddSection = async () => {
    if (!courseId || !newSectionTitle.trim()) return;
    const sortOrder = (course?.sections?.length ?? 0) + 1;
    await instructorApi.createSection(courseId, { title: newSectionTitle, sort_order: sortOrder });
    setNewSectionTitle('');
    setAddingSection(false);
    fetchCourse();
  };

  const handleAddLesson = async (sectionId: string) => {
    if (!newLesson.title.trim()) return;
    const section = course?.sections?.find((s) => s.id === sectionId);
    const sortOrder = (section?.lessons.length ?? 0) + 1;
    await instructorApi.createLesson(sectionId, { ...newLesson, sort_order: sortOrder });
    setNewLesson({ title: '', lesson_type: 'VIDEO', is_preview: false });
    setAddingLesson(null);
    fetchCourse();
  };

  // Simulate video upload: user pastes/enters URL directly (R2 upload needs presigned URL from backend)
  const handleVideoUrlSave = async (lessonId: string) => {
    setUploading(true);
    try {
      await instructorApi.updateLesson(lessonId, { video_url: videoUrl });
      setEditingLesson(null);
      setVideoUrl('');
      fetchCourse();
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <div className="text-gray-400">Đang tải...</div>;
  if (!course) return <div className="text-red-500">Không tìm thấy khóa học.</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{course.title}</h1>
        <p className="text-sm text-gray-500 mt-1">Quản lý sections và bài học</p>
      </div>

      {/* Sections */}
      <div className="space-y-4">
        {(course.sections ?? []).map((section) => (
          <div key={section.id} className="card">
            <h3 className="font-semibold text-gray-900 mb-3">{section.title}</h3>

            {/* Lesson list */}
            <div className="space-y-2 mb-3">
              {section.lessons.map((lesson: Lesson) => (
                <div key={lesson.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg" data-testid={`lesson-${lesson.id}`}>
                  <span className="text-lg shrink-0">
                    {lesson.lesson_type === 'VIDEO' ? '🎬' : lesson.lesson_type === 'QUIZ' ? '📝' : '📄'}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{lesson.title}</p>
                    {lesson.lesson_type === 'VIDEO' && (
                      <p className="text-xs text-gray-500 mt-0.5">
                        {lesson.video_url ? '✅ Có video' : '⚠️ Chưa có video'}
                      </p>
                    )}
                  </div>
                  {lesson.lesson_type === 'VIDEO' && (
                    <button
                      onClick={() => { setEditingLesson(lesson.id); setVideoUrl(lesson.video_url ?? ''); }}
                      className="btn-outline text-xs py-1 px-2 shrink-0"
                      data-testid={`set-video-${lesson.id}`}
                    >
                      {lesson.video_url ? 'Đổi video' : 'Thêm video'}
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Video URL dialog */}
            {editingLesson && section.lessons.find((l: Lesson) => l.id === editingLesson) && (
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200 mb-3">
                <p className="text-sm font-medium text-blue-900 mb-2">
                  Nhập URL video (từ Cloudflare R2 hoặc URL public):
                </p>
                <input
                  type="url"
                  className="w-full px-3 py-2 border border-blue-300 rounded-lg text-sm mb-2"
                  placeholder="https://..."
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  data-testid="video-url-input"
                />
                <p className="text-xs text-blue-600 mb-2">
                  💡 Ví dụ test: https://www.w3schools.com/html/mov_bbb.mp4
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleVideoUrlSave(editingLesson!)}
                    disabled={uploading || !videoUrl}
                    className="btn-primary text-xs py-1.5 px-3"
                    data-testid="save-video-url"
                  >
                    {uploading ? 'Đang lưu...' : 'Lưu URL'}
                  </button>
                  <button
                    onClick={() => { setEditingLesson(null); setVideoUrl(''); }}
                    className="btn-outline text-xs py-1.5 px-3"
                  >
                    Hủy
                  </button>
                </div>
                <input ref={fileInputRef} type="file" accept="video/*" className="hidden" />
              </div>
            )}

            {/* Add lesson form */}
            {addingLesson === section.id ? (
              <div className="p-3 bg-gray-100 rounded-lg space-y-2">
                <input
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="Tên bài học"
                  value={newLesson.title}
                  onChange={(e) => setNewLesson((l) => ({ ...l, title: e.target.value }))}
                  autoFocus
                  data-testid="new-lesson-title"
                />
                <div className="flex gap-2">
                  <select
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    value={newLesson.lesson_type}
                    onChange={(e) => setNewLesson((l) => ({ ...l, lesson_type: e.target.value }))}
                    data-testid="new-lesson-type"
                  >
                    <option value="VIDEO">Video</option>
                    <option value="DOCUMENT">Tài liệu</option>
                    <option value="QUIZ">Quiz</option>
                  </select>
                  <label className="flex items-center gap-1.5 text-sm text-gray-600">
                    <input
                      type="checkbox"
                      checked={newLesson.is_preview}
                      onChange={(e) => setNewLesson((l) => ({ ...l, is_preview: e.target.checked }))}
                    />
                    Preview miễn phí
                  </label>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleAddLesson(section.id)} className="btn-primary text-xs py-1.5 px-3" data-testid="confirm-add-lesson">Thêm</button>
                  <button onClick={() => setAddingLesson(null)} className="btn-outline text-xs py-1.5 px-3">Hủy</button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setAddingLesson(section.id)}
                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                data-testid={`add-lesson-btn-${section.id}`}
              >
                + Thêm bài học
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Add section */}
      {addingSection ? (
        <div className="card flex gap-2">
          <input
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
            placeholder="Tên section"
            value={newSectionTitle}
            onChange={(e) => setNewSectionTitle(e.target.value)}
            autoFocus
            onKeyDown={(e) => e.key === 'Enter' && handleAddSection()}
            data-testid="new-section-title"
          />
          <button onClick={handleAddSection} className="btn-primary text-sm" data-testid="confirm-add-section">Thêm</button>
          <button onClick={() => setAddingSection(false)} className="btn-outline text-sm">Hủy</button>
        </div>
      ) : (
        <button onClick={() => setAddingSection(true)} className="btn-outline w-full" data-testid="add-section-btn">
          + Thêm Section
        </button>
      )}
    </div>
  );
}

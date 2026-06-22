import { api } from './client';
import type { ApiResponse, PaginatedResponse, Course } from './types';

export interface InstructorCourse extends Course {
  sections?: Array<{
    id: string;
    title: string;
    sort_order: number;
    lessons: Array<{
      id: string;
      title: string;
      lesson_type: 'VIDEO' | 'DOCUMENT' | 'QUIZ';
      sort_order: number;
      is_preview: boolean;
      video_url: string | null;
      content: string | null;
    }>;
  }>;
}

export const instructorApi = {
  // Dashboard
  getDashboard: () =>
    api.get<ApiResponse<{ total_courses: number; total_students: number; total_revenue: number; recent_orders: unknown[] }>>('/instructor/dashboard'),

  // Courses
  getMyCourses: (params?: { page?: number; status?: string }) =>
    api.get<PaginatedResponse<InstructorCourse>>('/instructor/courses', { params }),
  getCourse: (id: string) =>
    api.get<ApiResponse<InstructorCourse>>(`/instructor/courses/${id}`),
  createCourse: (body: { title: string; description: string; category_id: string; price: number; level: string }) =>
    api.post<ApiResponse<InstructorCourse>>('/instructor/courses', body),
  updateCourse: (id: string, body: Partial<{ title: string; description: string; short_description: string; price: number; level: string; thumbnail_url: string; category_id: string }>) =>
    api.put<ApiResponse<InstructorCourse>>(`/instructor/courses/${id}`, body),
  submitForReview: (id: string) =>
    api.post<ApiResponse<InstructorCourse>>(`/instructor/courses/${id}/submit`, null),
  deleteCourse: (id: string) => api.delete(`/instructor/courses/${id}`),

  // Sections
  createSection: (courseId: string, body: { title: string; sort_order?: number }) =>
    api.post<ApiResponse<{ id: string; title: string; sort_order: number }>>(`/instructor/courses/${courseId}/sections`, body),
  updateSection: (sectionId: string, body: { title?: string; sort_order?: number }) =>
    api.patch(`/instructor/sections/${sectionId}`, body),
  deleteSection: (id: string) => api.delete(`/instructor/sections/${id}`),
  reorderSections: (courseId: string, ordered_ids: string[]) =>
    api.post(`/instructor/courses/${courseId}/sections/reorder`, { ordered_ids }),

  // Lessons
  createLesson: (sectionId: string, body: { title: string; lesson_type: string; sort_order?: number; is_preview?: boolean; content?: string }) =>
    api.post<ApiResponse<{ id: string; title: string; lesson_type: string; sort_order: number; is_preview: boolean }>>(`/instructor/sections/${sectionId}/lessons`, body),
  updateLesson: (lessonId: string, body: { title?: string; lesson_type?: string; sort_order?: number; is_preview?: boolean; video_url?: string | null; content?: string | null }) =>
    api.patch<ApiResponse<{ id: string; title: string; lesson_type: string; video_url: string | null }>>(`/instructor/lessons/${lessonId}`, body),
  deleteLesson: (id: string) => api.delete(`/instructor/lessons/${id}`),

  // Quiz
  getQuiz: (lessonId: string) =>
    api.get<ApiResponse<{ quiz: { id: string; title: string; passing_score: number; time_limit_seconds: number | null }; questions: Array<{ id: string; question_text: string; question_type: string; points: number; answers: Array<{ id: string; answer_text: string; is_correct: boolean; sort_order: number }> }> }>>(`/instructor/lessons/${lessonId}/quiz`),
  createQuiz: (lessonId: string, body: { title: string; passing_score: number; time_limit_seconds?: number }) =>
    api.post<ApiResponse<{ id: string; title: string; passing_score: number }>>(`/instructor/lessons/${lessonId}/quiz`, body),
  createQuestion: (quizId: string, body: { question_text: string; question_type: string; points: number; sort_order: number; answers: Array<{ answer_text: string; is_correct: boolean; sort_order: number }> }) =>
    api.post<ApiResponse<{ id: string; question_text: string }>>(`/instructor/quizzes/${quizId}/questions`, body),
  deleteQuestion: (questionId: string) => api.delete(`/instructor/questions/${questionId}`),
};

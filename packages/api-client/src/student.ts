import { api } from './client';
import type { ApiResponse, PaginatedResponse, Enrollment, EnrollmentDetail, Order, Lesson, LessonProgress, QuizQuestion, QuizAttempt } from './types';

export const studentApi = {
  // Enrollments — GET /student/enrollments
  getEnrollments: () => api.get<ApiResponse<Enrollment[]>>('/student/enrollments'),
  getEnrollmentDetail: (id: string) => api.get<ApiResponse<EnrollmentDetail>>(`/student/enrollments/${id}`),

  // Orders — /orders
  createOrder: (course_ids: string[]) =>
    api.post<ApiResponse<{ order: Order; qr_data: string; bank_info: Record<string, string> }>>('/orders', { course_ids }),
  getOrders: () => api.get<PaginatedResponse<Order>>('/orders'),
  cancelOrder: (id: string) => api.patch(`/orders/${id}/cancel`),

  // Lesson content — GET /student/lessons/:id
  getLesson: (id: string) => api.get<ApiResponse<Lesson>>(`/student/lessons/${id}`),

  // Progress — POST /student/lessons/:lessonId/progress (backend requires enrollment_id)
  updateLessonProgress: (
    lessonId: string,
    body: { enrollment_id: string; last_position_seconds?: number; is_completed?: boolean },
  ) => api.post<ApiResponse<LessonProgress>>(`/student/lessons/${lessonId}/progress`, body),

  // Quiz — GET /student/lessons/:lessonId/quiz
  getQuiz: (lessonId: string) =>
    api.get<ApiResponse<{ quiz: { id: string; title: string; time_limit_seconds: number | null; passing_score: number }; questions: QuizQuestion[] }>>(`/student/lessons/${lessonId}/quiz`),

  // Submit quiz — POST /student/quizzes/:quizId/attempts
  submitQuiz: (
    quizId: string,
    enrollment_id: string,
    answers: { question_id: string; selected_answer_ids: string[] }[],
  ) =>
    api.post<ApiResponse<{ attempt: QuizAttempt; score: number; is_passed: boolean }>>(
      `/student/quizzes/${quizId}/attempts`,
      { enrollment_id, answers },
    ),

  // Quiz attempt history
  getQuizAttempts: (quizId: string) =>
    api.get<ApiResponse<QuizAttempt[]>>(`/student/quizzes/${quizId}/attempts`),
};

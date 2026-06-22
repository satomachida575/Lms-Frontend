export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'STUDENT' | 'INSTRUCTOR' | 'ADMIN';
  avatar_url: string | null;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
}

export interface Course {
  id: string;
  slug: string;
  code: string | null;
  title: string;
  description: string;
  short_description: string | null;
  thumbnail_url: string | null;
  price: number;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  status: 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'ARCHIVED';
  language: string;
  duration_hours: number | null;
  published_at: string | null;
  created_at: string;
  category: { id: string; name: string; slug: string } | null;
  instructor: { id: string; full_name: string; avatar_url: string | null } | null;
  _count?: { sections: number; enrollments: number };
  sections?: Section[];
}

export interface Section {
  id: string;
  title: string;
  sort_order: number;
  lessons: Lesson[];
}

export interface Lesson {
  id: string;
  title: string;
  lesson_type: 'VIDEO' | 'DOCUMENT' | 'QUIZ';
  sort_order: number;
  duration_seconds: number | null;
  is_preview: boolean;
  video_url?: string | null;
  content?: string | null;
}

export interface Enrollment {
  id: string;
  status: 'ACTIVE' | 'COMPLETED' | 'SUSPENDED';
  enrolled_at: string;
  expires_at: string | null;
  total_lessons: number;
  completed_lessons: number;
  progress_percent: number;
  course: {
    id: string;
    slug: string;
    title: string;
    thumbnail_url: string | null;
    instructor: { id: string; full_name: string; avatar_url: string | null } | null;
  };
}

export interface EnrollmentDetail {
  enrollment: {
    id: string;
    status: string;
    enrolled_at: string;
    expires_at: string | null;
    course: {
      id: string;
      slug: string;
      title: string;
      thumbnail_url: string | null;
      instructor: { id: string; full_name: string; avatar_url: string | null } | null;
    };
    sections: Array<{
      id: string;
      title: string;
      sort_order: number;
      lessons: Array<{
        id: string;
        title: string;
        lesson_type: 'VIDEO' | 'DOCUMENT' | 'QUIZ';
        duration_seconds: number | null;
        sort_order: number;
        video_url: string | null;
      }>;
    }>;
  };
  lesson_progress: LessonProgress[];
}

export interface Order {
  id: string;
  status: 'PENDING' | 'PAID' | 'CANCELLED' | 'REFUNDED';
  total_amount: number;
  created_at: string;
  items?: Array<{ course: { id: string; title: string; slug: string; price: number } }>;
}

export interface LessonProgress {
  lesson_id: string;
  is_completed: boolean;
  last_position_seconds: number;
  completed_at: string | null;
}

export interface QuizQuestion {
  id: string;
  question_text: string;
  question_type: 'SINGLE' | 'MULTIPLE' | 'TRUE_FALSE';
  points: number;
  sort_order: number;
  answers: { id: string; answer_text: string; sort_order: number }[];
}

export interface QuizAttempt {
  id: string;
  score: number;
  is_passed: boolean;
  submitted_at: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  thumbnail_url: string | null;
  cover_image_url: string | null;
  tags: string[];
  is_featured: boolean;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  published_at: string | null;
  created_at: string;
  author: { full_name: string; avatar_url: string | null };
}

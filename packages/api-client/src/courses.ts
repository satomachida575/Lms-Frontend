import { api } from './client';
import type { ApiResponse, PaginatedResponse, Course, Section } from './types';

export interface CourseFilters {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  level?: string;
  sort?: 'newest' | 'popular' | 'price_asc' | 'price_desc';
}

export const coursesApi = {
  list: (filters: CourseFilters = {}) => {
    const params = new URLSearchParams();
    if (filters.page) params.set('page', String(filters.page));
    if (filters.limit) params.set('limit', String(filters.limit));
    if (filters.search) params.set('search', filters.search);
    if (filters.category) params.set('category', filters.category);
    if (filters.level) params.set('level', filters.level);
    if (filters.sort) params.set('sort', filters.sort);
    return api.get<PaginatedResponse<Course>>(`/courses?${params}`);
  },

  getBySlug: (slug: string) =>
    api.get<ApiResponse<Course & { sections: Section[] }>>(`/courses/${slug}`),

  getById: (id: string) =>
    api.get<ApiResponse<Course & { sections: Section[] }>>(`/courses/${id}`),

  getCategories: () =>
    api.get<ApiResponse<{ id: string; name: string; slug: string; course_count: number }[]>>('/categories'),
};

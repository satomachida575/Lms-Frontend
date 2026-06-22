import { api } from './client';
import type { PaginatedResponse, ApiResponse, BlogPost } from './types';

export const blogApi = {
  list: (params?: { page?: number; limit?: number }) =>
    api.get<PaginatedResponse<BlogPost>>('/blog/posts', { params }),

  getBySlug: (slug: string) =>
    api.get<ApiResponse<BlogPost>>(`/blog/posts/${slug}`),
};

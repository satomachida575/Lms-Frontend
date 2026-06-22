import { api } from './client';
import type { ApiResponse, PaginatedResponse, User, Course, Order } from './types';

export const adminApi = {
  // Stats
  getStats: () =>
    api.get<ApiResponse<{ total_users: number; total_courses: number; total_revenue: number; total_orders: number }>>('/admin/stats/overview'),

  // Users
  getUsers: (params?: { page?: number; role?: string; search?: string }) =>
    api.get<PaginatedResponse<User>>('/admin/users', { params }),
  setUserStatus: (id: string, is_active: boolean) =>
    api.patch(`/admin/users/${id}/status`, { is_active }),

  // Courses
  getCourses: (params?: { page?: number; status?: string }) =>
    api.get<PaginatedResponse<Course>>('/admin/courses', { params }),
  setCourseStatus: (id: string, status: string) =>
    api.patch(`/admin/courses/${id}/status`, { status }),
  updateCourse: (id: string, body: Partial<{ title: string; description: string; thumbnail_url: string; price: number; status: string }>) =>
    api.patch(`/admin/courses/${id}`, body),

  // Orders
  getOrders: (params?: { page?: number; status?: string }) =>
    api.get<PaginatedResponse<Order>>('/admin/orders', { params }),
  confirmOrder: (id: string, transaction_ref: string, amount: number) =>
    api.patch(`/admin/orders/${id}/confirm-payment`, { transaction_ref, amount }),
  cancelOrder: (id: string) => api.patch(`/admin/orders/${id}/cancel`),

  // Blog
  getBlogPosts: (params?: { page?: number; status?: string }) =>
    api.get('/admin/blog/posts', { params }),
  createBlogPost: (body: { title: string; slug: string; content: string; status?: string; excerpt?: string; cover_image_url?: string }) =>
    api.post('/admin/blog/posts', body),
  updateBlogPost: (id: string, body: Partial<{ title: string; slug: string; content: string; status: string; excerpt: string; thumbnail_url: string; tags: string[]; is_featured: boolean }>) =>
    api.put(`/admin/blog/posts/${id}`, body),
  deleteBlogPost: (id: string) => api.delete(`/admin/blog/posts/${id}`),

  // Instructors (UM-09 / AD-12)
  getInstructors: () => api.get('/admin/instructors'),
  createInstructor: (body: {
    full_name: string; email: string; password: string;
    job_title?: string | null; location?: string | null;
    years_experience?: number | null; bio?: string | null;
  }) => api.post('/admin/instructors', body),
  updateInstructor: (id: string, body: {
    full_name?: string; avatar_url?: string | null;
    job_title?: string | null; location?: string | null;
    years_experience?: number | null; bio?: string | null;
    website_url?: string | null; linkedin_url?: string | null; facebook_url?: string | null;
  }) => api.patch(`/admin/instructors/${id}`, body),
  deleteInstructor: (id: string) => api.delete(`/admin/instructors/${id}`),
  uploadInstructorAvatar: (id: string, file: File) => {
    const form = new FormData();
    form.append('avatar', file);
    return api.post<{ success: boolean; data: { url: string } }>(`/admin/instructors/${id}/avatar`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  uploadImage: (file: File, folder: 'thumbnails' | 'avatars' | 'images' = 'thumbnails') => {
    const form = new FormData();
    form.append('image', file);
    return api.post<{ success: boolean; data: { url: string } }>(`/admin/upload/image?folder=${folder}`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Admin Tasks (やること)
  getTasks: () => api.get('/admin/tasks'),
  createTask: (body: object) => api.post('/admin/tasks', body),
  updateTask: (id: string, body: object) => api.patch(`/admin/tasks/${id}`, body),
  deleteTask: (id: string) => api.delete(`/admin/tasks/${id}`),
  reorderTasks: (ids: string[]) => api.patch('/admin/tasks/reorder', { ids }),

  // System
  backupDb: () => api.post('/admin/system/backup-db', {}, { responseType: 'blob' }),
  getBugReport: () => api.get<{ success: boolean; data: { content: string } }>('/admin/system/bug-report'),

  // Contact
  getContactRequests: (params?: { page?: number; status?: string }) =>
    api.get('/admin/contact-requests', { params }),
};

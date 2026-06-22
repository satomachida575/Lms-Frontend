import { api } from './client';
import type { ApiResponse } from './types';

export const contactApi = {
  submit: (body: { name: string; email: string; subject: string; message: string }) =>
    api.post<ApiResponse<{ message: string }>>('/contact', { full_name: body.name, email: body.email, subject: body.subject, message: body.message }),
};

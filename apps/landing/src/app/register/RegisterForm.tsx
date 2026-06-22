'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authApi } from '@lms/api-client';

const schema = z.object({
  full_name: z.string().min(2, 'Họ tên tối thiểu 2 ký tự'),
  email: z.string().email('Email không hợp lệ'),
  password: z
    .string()
    .min(8, 'Mật khẩu tối thiểu 8 ký tự')
    .regex(/[A-Z]/, 'Phải có chữ hoa')
    .regex(/[0-9]/, 'Phải có số'),
});
type FormData = z.infer<typeof schema>;

export function RegisterForm() {
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setServerError('');
    try {
      await authApi.register(data);
      setSuccess(true);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: { message?: string } } } })
        ?.response?.data?.error?.message ?? 'Đăng ký thất bại. Vui lòng thử lại.';
      setServerError(msg);
    }
  };

  if (success) {
    return (
      <div className="text-center space-y-3" data-testid="register-success">
        <div className="text-4xl">📧</div>
        <h2 className="text-xl font-semibold text-gray-900">Kiểm tra email của bạn!</h2>
        <p className="text-gray-600 text-sm">
          Chúng tôi đã gửi link xác thực. Vui lòng mở email và nhấn xác nhận để kích hoạt tài khoản.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div>
        <label className="form-label" htmlFor="full_name">Họ và tên</label>
        <input
          id="full_name"
          type="text"
          className="input-field"
          placeholder="Nguyễn Văn A"
          {...register('full_name')}
        />
        {errors.full_name && <p className="form-error">{errors.full_name.message}</p>}
      </div>

      <div>
        <label className="form-label" htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          className="input-field"
          placeholder="email@example.com"
          autoComplete="email"
          {...register('email')}
        />
        {errors.email && <p className="form-error">{errors.email.message}</p>}
      </div>

      <div>
        <label className="form-label" htmlFor="password">Mật khẩu</label>
        <input
          id="password"
          type="password"
          className="input-field"
          placeholder="Tối thiểu 8 ký tự, có chữ hoa và số"
          autoComplete="new-password"
          {...register('password')}
        />
        {errors.password && <p className="form-error">{errors.password.message}</p>}
      </div>

      {serverError && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700" role="alert">
          {serverError}
        </div>
      )}

      <button type="submit" className="btn-primary w-full" disabled={isSubmitting}>
        {isSubmitting ? 'Đang xử lý...' : 'Tạo tài khoản'}
      </button>
    </form>
  );
}

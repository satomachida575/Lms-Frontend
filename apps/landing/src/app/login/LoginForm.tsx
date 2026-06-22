'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';

const schema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
});
type FormData = z.infer<typeof schema>;

const STUDENT_APP_URL = process.env.NEXT_PUBLIC_STUDENT_URL || 'http://localhost:3003';
const INSTRUCTOR_APP_URL = process.env.NEXT_PUBLIC_INSTRUCTOR_URL || 'http://localhost:3004';

export function LoginForm() {
  const [serverError, setServerError] = useState('');
  const login = useAuthStore((s) => s.login);
  const router = useRouter();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async ({ email, password }: FormData) => {
    setServerError('');
    try {
      const { access_token, refresh_token, user } = await login(email, password);
      const params = new URLSearchParams({ access_token, refresh_token });
      if (user.role === 'STUDENT') {
        window.location.href = `${STUDENT_APP_URL}?${params}`;
      } else if (user.role === 'INSTRUCTOR') {
        window.location.href = `${INSTRUCTOR_APP_URL}?${params}`;
      } else {
        router.push('/');
      }
    } catch (err: unknown) {
      const code = (err as { response?: { data?: { error?: { code?: string } } } })
        ?.response?.data?.error?.code;
      if (code === 'ERR_ACCOUNT_INACTIVE') {
        setServerError('Tài khoản của bạn đã bị khóa. Vui lòng liên hệ hỗ trợ.');
      } else if (code === 'ERR_EMAIL_NOT_VERIFIED') {
        setServerError('Email chưa được xác thực. Vui lòng kiểm tra hộp thư.');
      } else {
        setServerError('Email hoặc mật khẩu không đúng.');
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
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
          placeholder="Mật khẩu"
          autoComplete="current-password"
          {...register('password')}
        />
        {errors.password && <p className="form-error">{errors.password.message}</p>}
      </div>

      {serverError && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700" role="alert" data-testid="login-error">
          {serverError}
        </div>
      )}

      <button type="submit" className="btn-primary w-full" disabled={isSubmitting} data-testid="login-submit">
        {isSubmitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
      </button>
    </form>
  );
}

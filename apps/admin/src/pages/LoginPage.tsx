import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAdminAuth } from '../store/auth';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
type FormData = z.infer<typeof schema>;

export function LoginPage() {
  const [error, setError] = useState('');
  const { login } = useAdminAuth();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async ({ email, password }: FormData) => {
    setError('');
    try {
      await login(email, password);
    } catch (err: unknown) {
      const msg = (err as Error).message;
      // axios network error (backend not running)
      if (msg === 'Network Error' || msg.includes('ERR_CONNECTION_REFUSED') || msg === 'ERR_NETWORK') {
        setError('Không kết nối được server. Vui lòng kiểm tra backend đã chạy chưa.');
      } else if (msg === 'ERR_FORBIDDEN') {
        setError('Tài khoản này không có quyền Admin.');
      } else {
        setError('Email hoặc mật khẩu không đúng.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <span className="text-white font-bold text-2xl">LMS Admin</span>
          <p className="text-gray-400 text-sm mt-1">Trang quản trị hệ thống</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-2xl p-8 space-y-4" data-testid="admin-login-form">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm" {...register('email')} data-testid="admin-email" />
            {errors.email && <p className="text-red-600 text-xs mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu</label>
            <input type="password" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm" {...register('password')} data-testid="admin-password" />
          </div>
          {error && <p className="text-red-600 text-sm text-center" data-testid="login-error">{error}</p>}
          <button type="submit" className="btn-primary w-full" disabled={isSubmitting} data-testid="admin-login-submit">
            {isSubmitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>
      </div>
    </div>
  );
}

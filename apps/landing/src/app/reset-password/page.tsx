'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { authApi } from '@lms/api-client';

const schema = z.object({
  new_password: z.string().min(8, 'Tối thiểu 8 ký tự').regex(/[A-Z]/, 'Phải có chữ hoa').regex(/[0-9]/, 'Phải có số'),
  confirm: z.string(),
}).refine((d) => d.new_password === d.confirm, { message: 'Mật khẩu không khớp', path: ['confirm'] });
type FormData = z.infer<typeof schema>;

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async ({ new_password }: FormData) => {
    setServerError('');
    try {
      await authApi.resetPassword(token, new_password);
      setSuccess(true);
    } catch {
      setServerError('Link đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.');
    }
  };

  if (!token) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <p className="text-red-600">Link không hợp lệ.</p>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-5xl mb-4">✅</div>
          <h1 className="text-2xl font-bold mb-2">Đặt lại mật khẩu thành công!</h1>
          <Link href="/login" className="btn-primary">Đăng nhập ngay</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-8">Đặt lại mật khẩu</h1>
        <div className="bg-white rounded-2xl shadow-sm border p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="form-label">Mật khẩu mới</label>
              <input type="password" className="input-field" {...register('new_password')} />
              {errors.new_password && <p className="form-error">{errors.new_password.message}</p>}
            </div>
            <div>
              <label className="form-label">Xác nhận mật khẩu</label>
              <input type="password" className="input-field" {...register('confirm')} />
              {errors.confirm && <p className="form-error">{errors.confirm.message}</p>}
            </div>
            {serverError && <p className="form-error text-center">{serverError}</p>}
            <button type="submit" className="btn-primary w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Đang xử lý...' : 'Đặt lại mật khẩu'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

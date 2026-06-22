'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { authApi } from '@lms/api-client';

const schema = z.object({ email: z.string().email('Email không hợp lệ') });
type FormData = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async ({ email }: FormData) => {
    await authApi.forgotPassword(email).catch(() => {});
    // Always show success to avoid email enumeration
    setSent(true);
  };

  if (sent) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="text-5xl mb-4">📧</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Kiểm tra email của bạn</h1>
          <p className="text-gray-600 mb-6">
            Nếu email tồn tại trong hệ thống, bạn sẽ nhận được link đặt lại mật khẩu trong vòng vài phút.
          </p>
          <Link href="/login" className="btn-outline">Quay lại đăng nhập</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Quên mật khẩu?</h1>
          <p className="mt-2 text-gray-600">Nhập email để nhận link đặt lại mật khẩu.</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="form-label" htmlFor="email">Email</label>
              <input id="email" type="email" className="input-field" placeholder="email@example.com" {...register('email')} />
              {errors.email && <p className="form-error">{errors.email.message}</p>}
            </div>
            <button type="submit" className="btn-primary w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Đang gửi...' : 'Gửi link đặt lại'}
            </button>
          </form>
          <p className="mt-4 text-center text-sm">
            <Link href="/login" className="text-primary-600 hover:underline">Quay lại đăng nhập</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

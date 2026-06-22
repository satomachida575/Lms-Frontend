'use client';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { authApi } from '@lms/api-client';

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Không tìm thấy token xác thực.');
      return;
    }
    authApi
      .verifyEmail(token)
      .then(() => setStatus('success'))
      .catch((err) => {
        const code = err?.response?.data?.error?.code;
        setStatus('error');
        if (code === 'ERR_TOKEN_EXPIRED') {
          setMessage('Link xác thực đã hết hạn. Vui lòng đăng ký lại.');
        } else {
          setMessage('Link xác thực không hợp lệ hoặc đã được dùng.');
        }
      });
  }, [token]);

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        {status === 'loading' && (
          <>
            <div className="text-4xl mb-4">⏳</div>
            <p className="text-gray-600">Đang xác thực email...</p>
          </>
        )}
        {status === 'success' && (
          <>
            <div className="text-5xl mb-4">✅</div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Xác thực thành công!</h1>
            <p className="text-gray-600 mb-6">Tài khoản của bạn đã được kích hoạt.</p>
            <Link href="/login" className="btn-primary" data-testid="go-to-login">
              Đăng nhập ngay
            </Link>
          </>
        )}
        {status === 'error' && (
          <>
            <div className="text-5xl mb-4">❌</div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Xác thực thất bại</h1>
            <p className="text-gray-600 mb-6">{message}</p>
            <Link href="/register" className="btn-primary">
              Đăng ký lại
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

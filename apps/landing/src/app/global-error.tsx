'use client';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="vi">
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif', background: '#f9fafb' }}>
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center', padding: '0 24px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '8px' }}>Lỗi hệ thống</h2>
            <p style={{ color: '#6b7280', marginBottom: '24px', fontSize: '14px' }}>
              {error.message || 'Vui lòng thử tải lại trang.'}
            </p>
            <button
              onClick={reset}
              style={{
                padding: '8px 20px', borderRadius: '8px',
                background: '#4f46e5', color: '#fff',
                border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 600,
              }}
            >
              Tải lại
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}

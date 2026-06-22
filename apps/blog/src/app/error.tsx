'use client';

import { useEffect } from 'react';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center px-6">
        <h2 className="text-xl font-bold text-gray-900 mb-2">Có lỗi xảy ra</h2>
        <p className="text-gray-500 mb-4 text-sm">{error.message || 'Lỗi không xác định'}</p>
        <button onClick={reset} className="px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700">
          Thử lại
        </button>
      </div>
    </div>
  );
}

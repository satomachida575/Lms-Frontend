import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center px-6">
        <p className="text-6xl font-bold text-indigo-600 mb-4">404</p>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Trang không tồn tại</h2>
        <p className="text-gray-500 mb-6 text-sm">Trang bạn đang tìm không tồn tại hoặc đã bị xoá.</p>
        <Link href="/" className="px-5 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 inline-block">
          Về trang chủ
        </Link>
      </div>
    </div>
  );
}

import type { Metadata } from 'next';
import { CourseCatalogClient } from './CourseCatalogClient';

export const metadata: Metadata = {
  title: 'Danh sách khóa học',
  description: 'Khám phá hàng nghìn khóa học đa dạng về lập trình, thiết kế, kinh doanh và nhiều hơn nữa.',
};

export default function CoursesPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Khóa học</h1>
      <p className="text-gray-600 mb-8">Tìm khóa học phù hợp với bạn.</p>
      <CourseCatalogClient />
    </div>
  );
}

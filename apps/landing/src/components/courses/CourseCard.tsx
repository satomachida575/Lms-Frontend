import Link from 'next/link';
import Image from 'next/image';
import type { Course } from '@lms/api-client';

const LEVEL_LABEL: Record<string, string> = {
  BEGINNER: 'Cơ bản',
  INTERMEDIATE: 'Trung cấp',
  ADVANCED: 'Nâng cao',
};

export function CourseCard({ course }: { course: Course }) {
  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group bg-white rounded-xl border border-gray-200 hover:shadow-md transition-shadow overflow-hidden flex flex-col"
      data-testid="course-card"
    >
      <div className="relative h-44 bg-gray-100">
        {course.thumbnail_url ? (
          <Image
            src={course.thumbnail_url}
            alt={course.title}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-4xl">📚</div>
        )}
      </div>
      <div className="p-4 flex flex-col flex-1">
        {course.category && (
          <span className="text-xs font-medium text-primary-600 uppercase tracking-wide mb-1">
            {course.category.name}
          </span>
        )}
        <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors line-clamp-2 mb-2">
          {course.title}
        </h3>
        {course.instructor && (
          <p className="text-xs text-gray-500 mb-3">{course.instructor.full_name}</p>
        )}
        <div className="mt-auto flex items-center justify-between">
          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
            {LEVEL_LABEL[course.level] ?? course.level}
          </span>
          <span className="font-bold text-gray-900">
            {course.price === 0 ? 'Miễn phí' : `${course.price.toLocaleString('vi-VN')}₫`}
          </span>
        </div>
      </div>
    </Link>
  );
}

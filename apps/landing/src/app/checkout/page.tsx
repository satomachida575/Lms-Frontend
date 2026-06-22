'use client';
import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { coursesApi, studentApi } from '@lms/api-client';
import type { Course, Order } from '@lms/api-client';
import { useAuthStore } from '@/lib/auth-store';

export default function CheckoutPage() {
  const searchParams = useSearchParams();
  const courseId = searchParams.get('courseId') ?? '';
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  const [course, setCourse] = useState<Course | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) { router.push(`/login?next=/checkout?courseId=${courseId}`); return; }
    if (!courseId) { router.push('/courses'); return; }
    coursesApi.getById(courseId)
      .then((r) => setCourse(r.data.data))
      .catch(() => router.push('/courses'))
      .finally(() => setLoading(false));
  }, [courseId, user, router]);

  const handlePlaceOrder = async () => {
    if (!courseId) return;
    setPlacing(true);
    setError('');
    try {
      const res = await studentApi.createOrder(courseId);
      setOrder(res.data.data);
    } catch (err: unknown) {
      const code = (err as { response?: { data?: { error?: { code?: string } } } })?.response?.data?.error?.code;
      if (code === 'ERR_ALREADY_ENROLLED') {
        setError('Bạn đã đăng ký khóa học này rồi.');
      } else {
        setError('Đặt hàng thất bại. Vui lòng thử lại.');
      }
    } finally {
      setPlacing(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Đang tải...</div>;
  if (!course) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Xác nhận đặt hàng</h1>

      {order ? (
        <div className="bg-white rounded-2xl border p-8 text-center space-y-4">
          <div className="text-5xl">✅</div>
          <h2 className="text-xl font-bold">Đặt hàng thành công!</h2>
          <p className="text-gray-600">
            Mã đơn hàng: <span className="font-mono font-semibold">{order.id.slice(0, 8).toUpperCase()}</span>
          </p>
          <p className="text-gray-600 text-sm">
            Vui lòng chờ Admin xác nhận thanh toán. Bạn sẽ nhận được thông báo qua email.
          </p>
          <div className="bg-gray-50 rounded-xl p-6 text-left">
            <h3 className="font-semibold mb-3">Thông tin chuyển khoản:</h3>
            <div className="text-sm space-y-1 text-gray-700">
              <p>Ngân hàng: <strong>VietcomBank</strong></p>
              <p>Số tài khoản: <strong>1234567890</strong></p>
              <p>Tên: <strong>CONG TY LMS</strong></p>
              <p>Số tiền: <strong>{course.price.toLocaleString('vi-VN')}₫</strong></p>
              <p>Nội dung: <strong>LMS {order.id.slice(0, 8).toUpperCase()}</strong></p>
            </div>
          </div>
          <button onClick={() => router.push('/courses')} className="btn-outline">Tiếp tục mua sắm</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          {/* Order summary */}
          <div className="md:col-span-3 bg-white rounded-2xl border p-6 space-y-4">
            <h2 className="font-semibold text-gray-900">Tóm tắt đơn hàng</h2>
            <div className="flex gap-4">
              <div className="relative w-24 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                {course.thumbnail_url ? (
                  <Image src={course.thumbnail_url} alt={course.title} fill className="object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-2xl">📚</div>
                )}
              </div>
              <div>
                <p className="font-medium text-gray-900 line-clamp-2" data-testid="checkout-course-title">{course.title}</p>
                {course.instructor && <p className="text-sm text-gray-500">{course.instructor.full_name}</p>}
              </div>
            </div>
            <div className="border-t pt-4 flex justify-between font-bold text-lg">
              <span>Tổng cộng</span>
              <span>{course.price.toLocaleString('vi-VN')}₫</span>
            </div>
            {error && <p className="text-red-600 text-sm">{error}</p>}
            <button
              onClick={handlePlaceOrder}
              disabled={placing}
              className="btn-primary w-full"
              data-testid="confirm-order"
            >
              {placing ? 'Đang xử lý...' : 'Đặt hàng'}
            </button>
          </div>

          {/* Payment info */}
          <div className="md:col-span-2 bg-blue-50 rounded-2xl border border-blue-100 p-6 text-sm space-y-3">
            <h3 className="font-semibold text-gray-900">Hướng dẫn thanh toán</h3>
            <p className="text-gray-600">1. Nhấn "Đặt hàng" để tạo đơn hàng</p>
            <p className="text-gray-600">2. Chuyển khoản theo thông tin được cung cấp</p>
            <p className="text-gray-600">3. Admin sẽ xác nhận trong vòng 24h</p>
            <p className="text-gray-600">4. Bạn có thể bắt đầu học ngay sau khi xác nhận</p>
          </div>
        </div>
      )}
    </div>
  );
}

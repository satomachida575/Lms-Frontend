import { useEffect, useState } from 'react';
import { studentApi } from '@lms/api-client';
import type { Order } from '@lms/api-client';

const STATUS_LABEL: Record<string, { label: string; color: string }> = {
  PENDING: { label: 'Chờ xác nhận', color: 'text-yellow-700 bg-yellow-50' },
  PAID: { label: 'Đã thanh toán', color: 'text-green-700 bg-green-50' },
  CANCELLED: { label: 'Đã hủy', color: 'text-gray-600 bg-gray-50' },
  REFUNDED: { label: 'Hoàn tiền', color: 'text-red-700 bg-red-50' },
};

export function BillingPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentApi.getOrders()
      .then((r) => setOrders(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleCancel = async (id: string) => {
    await studentApi.cancelOrder(id);
    setOrders((o) => o.map((ord) => ord.id === id ? { ...ord, status: 'CANCELLED' } : ord));
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Lịch sử đơn hàng</h1>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />)}</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 text-gray-500">Chưa có đơn hàng nào.</div>
      ) : (
        <div className="space-y-3" data-testid="orders-list">
          {orders.map((order) => {
            const st = STATUS_LABEL[order.status] ?? { label: order.status, color: 'text-gray-600 bg-gray-50' };
            return (
              <div key={order.id} className="card flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{order.course?.title ?? '—'}</p>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {new Date(order.created_at).toLocaleDateString('vi-VN')} •{' '}
                    {order.total_amount.toLocaleString('vi-VN')}₫
                  </p>
                </div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${st.color}`}>
                  {st.label}
                </span>
                {order.status === 'PENDING' && (
                  <button
                    onClick={() => handleCancel(order.id)}
                    className="text-xs text-red-600 hover:text-red-800 font-medium"
                  >
                    Hủy
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

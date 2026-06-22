import { useEffect, useState } from 'react';
import { adminApi } from '@lms/api-client';
import type { Order } from '@lms/api-client';

const STATUS: Record<string, { label: string; badge: string }> = {
  PENDING: { label: 'Chờ xác nhận', badge: 'badge-yellow' },
  PAID: { label: 'Đã thanh toán', badge: 'badge-green' },
  CANCELLED: { label: 'Đã hủy', badge: 'badge-gray' },
  REFUNDED: { label: 'Hoàn tiền', badge: 'badge-red' },
};

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchOrders = (status = filter) => {
    setLoading(true);
    adminApi.getOrders({ status: status || undefined })
      .then((r) => setOrders(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); }, [filter]);

  const handleConfirm = async (id: string) => {
    const ref = window.prompt('Nhập mã transaction (ví dụ: TXN-001):');
    if (!ref) return;
    const amtStr = window.prompt('Nhập số tiền đã nhận (VNĐ):');
    const amt = parseInt(amtStr ?? '0', 10);
    if (!amt) return;
    setActionLoading(id);
    try {
      await adminApi.confirmOrder(id, ref, amt);
      setOrders((o) => o.map((ord) => ord.id === id ? { ...ord, status: 'PAID' } : ord));
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancel = async (id: string) => {
    setActionLoading(id);
    try {
      await adminApi.cancelOrder(id);
      setOrders((o) => o.map((ord) => ord.id === id ? { ...ord, status: 'CANCELLED' } : ord));
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Đơn hàng</h1>
        <select
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          data-testid="order-filter"
        >
          <option value="">Tất cả</option>
          <option value="PENDING">Chờ xác nhận</option>
          <option value="PAID">Đã thanh toán</option>
          <option value="CANCELLED">Đã hủy</option>
        </select>
      </div>

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />)}</div>
      ) : orders.length === 0 ? (
        <p className="text-center text-gray-500 py-10">Không có đơn hàng nào.</p>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm" data-testid="orders-table">
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 text-left">Mã đơn</th>
                <th className="px-4 py-3 text-left">Khóa học</th>
                <th className="px-4 py-3 text-left">Số tiền</th>
                <th className="px-4 py-3 text-left">Ngày tạo</th>
                <th className="px-4 py-3 text-left">Trạng thái</th>
                <th className="px-4 py-3 text-left">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((order) => {
                const st = STATUS[order.status] ?? { label: order.status, badge: 'badge-gray' };
                return (
                  <tr key={order.id} className="hover:bg-gray-50" data-testid={`order-row-${order.id}`}>
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{order.id.slice(0, 8).toUpperCase()}</td>
                    <td className="px-4 py-3 font-medium text-gray-900 max-w-xs truncate">{order.course?.title ?? '—'}</td>
                    <td className="px-4 py-3 font-semibold">{order.total_amount.toLocaleString('vi-VN')}₫</td>
                    <td className="px-4 py-3 text-gray-500">{new Date(order.created_at).toLocaleDateString('vi-VN')}</td>
                    <td className="px-4 py-3">
                      <span className={st.badge}>{st.label}</span>
                    </td>
                    <td className="px-4 py-3">
                      {order.status === 'PENDING' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleConfirm(order.id)}
                            disabled={actionLoading === order.id}
                            className="btn-primary text-xs py-1 px-3"
                            data-testid={`confirm-order-${order.id}`}
                          >
                            Xác nhận
                          </button>
                          <button
                            onClick={() => handleCancel(order.id)}
                            disabled={actionLoading === order.id}
                            className="btn-danger text-xs py-1 px-3"
                            data-testid={`cancel-order-${order.id}`}
                          >
                            Hủy
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

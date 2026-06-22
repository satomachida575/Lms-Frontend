import { useEffect, useState } from 'react';
import { adminApi } from '@lms/api-client';
import type { User } from '@lms/api-client';

const ROLE_LABEL: Record<string, string> = {
  STUDENT: 'Học viên', INSTRUCTOR: 'Giảng viên', ADMIN: 'Admin',
};

export function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    adminApi.getUsers({ search: search || undefined })
      .then((r) => setUsers(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search]);

  const toggleStatus = async (user: User) => {
    setActionId(user.id);
    try {
      await adminApi.setUserStatus(user.id, !user.is_active);
      setUsers((u) => u.map((x) => x.id === user.id ? { ...x, is_active: !user.is_active } : x));
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold text-gray-900">Người dùng</h1>
        <input
          type="search"
          placeholder="Tìm theo email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm w-60"
          data-testid="user-search"
        />
      </div>

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-12 bg-gray-100 rounded-xl animate-pulse" />)}</div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm" data-testid="users-table">
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 text-left">Họ tên</th>
                <th className="px-4 py-3 text-left">Email</th>
                <th className="px-4 py-3 text-left">Vai trò</th>
                <th className="px-4 py-3 text-left">Trạng thái</th>
                <th className="px-4 py-3 text-left">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((user) => (
                <tr key={user.id} data-testid={`user-row-${user.id}`}>
                  <td className="px-4 py-3 font-medium text-gray-900">{user.full_name}</td>
                  <td className="px-4 py-3 text-gray-600">{user.email}</td>
                  <td className="px-4 py-3">
                    <span className="badge-gray">{ROLE_LABEL[user.role] ?? user.role}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={user.is_active ? 'badge-green' : 'badge-red'}>
                      {user.is_active ? 'Hoạt động' : 'Đã khóa'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {user.role !== 'ADMIN' && (
                      <button
                        onClick={() => toggleStatus(user)}
                        disabled={actionId === user.id}
                        className={user.is_active ? 'btn-danger text-xs py-1 px-3' : 'btn-outline text-xs py-1 px-3'}
                        data-testid={`toggle-user-${user.id}`}
                      >
                        {user.is_active ? 'Khóa' : 'Mở khóa'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

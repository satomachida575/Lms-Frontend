import { useInstructorAuth } from '../store/auth';

export function ProfilePage() {
  const { user } = useInstructorAuth();

  return (
    <div className="max-w-lg space-y-5">
      <h1 className="text-2xl font-bold text-gray-900">Hồ sơ</h1>
      <div className="card space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-500">Họ tên</label>
          <p className="text-gray-900 mt-1">{user?.full_name}</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-500">Email</label>
          <p className="text-gray-900 mt-1">{user?.email}</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-500">Vai trò</label>
          <p className="text-gray-900 mt-1">Giảng viên</p>
        </div>
      </div>
    </div>
  );
}

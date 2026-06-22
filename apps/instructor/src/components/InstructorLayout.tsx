import { NavLink } from 'react-router-dom';
import { useInstructorAuth } from '../store/auth';

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/courses', label: 'Khóa học của tôi', icon: '📚' },
  { to: '/profile', label: 'Hồ sơ', icon: '👤' },
];

export function InstructorLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useInstructorAuth();

  return (
    <div className="min-h-screen flex">
      <aside className="w-60 bg-gray-900 text-white flex flex-col">
        <div className="p-5 border-b border-gray-800">
          <span className="font-bold text-lg">LMS Instructor</span>
          <p className="text-xs text-gray-400 mt-1 truncate">{user?.full_name}</p>
        </div>
        <nav className="flex-1 py-4 px-3 space-y-1">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-primary-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`
              }
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-800">
          <button onClick={logout} className="w-full text-left text-sm text-gray-400 hover:text-white px-3 py-2">
            🚪 Đăng xuất
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto px-6 py-8">{children}</div>
      </main>
    </div>
  );
}

import { useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../store/auth';
import {
  LayoutDashboard, Users, BookOpen, GraduationCap, CreditCard,
  FileEdit, Bug, ClipboardList, CheckSquare, LogOut, GripVertical,
  ChevronUp, ChevronDown,
} from 'lucide-react';

const NAV_DEFAULT = [
  { to: '/todo',         label: 'やること',    icon: CheckSquare },
  { to: '/dashboard',   label: 'Dashboard',  icon: LayoutDashboard },
  { to: '/orders',      label: 'Đơn hàng',   icon: CreditCard },
  { to: '/users',       label: 'Người dùng', icon: Users },
  { to: '/courses',     label: 'Khóa học',   icon: BookOpen },
  { to: '/instructors', label: 'Giảng viên', icon: GraduationCap },
  { to: '/blog',        label: 'Blog',       icon: FileEdit },
  { to: '/bugs',        label: 'Bug管理',    icon: Bug },
];

const DOC_SUBNAV = [
  { to: '/requirements',                    label: 'Tracker',              exact: true },
  { to: '/requirements/requirements',       label: '要求定義' },
  { to: '/requirements/specifications',     label: '要件定義' },
  { to: '/requirements/architecture',       label: '基本設計 — Arch' },
  { to: '/requirements/db-design',          label: '基本設計 — DB' },
  { to: '/requirements/ui-design',          label: '基本設計 — UI' },
  { to: '/requirements/api-design',         label: '詳細設計 — API' },
  { to: '/requirements/component-design',   label: '詳細設計 — Component' },
  { to: '/requirements/ut-plan',            label: 'UT Plan' },
  { to: '/requirements/ut-result',          label: 'UT Result' },
  { to: '/requirements/it-plan',            label: 'IT Plan' },
  { to: '/requirements/st-plan',            label: 'ST Plan' },
  { to: '/requirements/uat-plan',           label: 'UAT Plan' },
  { to: '/requirements/bug-fix',            label: 'Bug Fix Log' },
];

const NAV_ORDER_KEY = 'lms_admin_nav_order';

function loadNav() {
  try {
    const saved = localStorage.getItem(NAV_ORDER_KEY);
    if (!saved) return NAV_DEFAULT;
    const order: string[] = JSON.parse(saved);
    const map = Object.fromEntries(NAV_DEFAULT.map(n => [n.to, n]));
    const sorted = order.map(to => map[to]).filter(Boolean);
    NAV_DEFAULT.forEach(n => { if (!order.includes(n.to)) sorted.push(n); });
    return sorted;
  } catch { return NAV_DEFAULT; }
}

function saveNav(nav: typeof NAV_DEFAULT) {
  localStorage.setItem(NAV_ORDER_KEY, JSON.stringify(nav.map(n => n.to)));
}

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAdminAuth();
  const location = useLocation();
  const inRequirements = location.pathname.startsWith('/requirements');
  const [reqOpen, setReqOpen] = useState(inRequirements);
  const [nav, setNav] = useState(loadNav);

  const dragFrom = useRef<string | null>(null);
  const dragTo   = useRef<string | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);

  const onDragStart = (to: string) => { dragFrom.current = to; };
  const onDragOver  = (e: React.DragEvent, to: string) => { e.preventDefault(); dragTo.current = to; setDragOver(to); };
  const onDragEnd   = () => { setDragOver(null); };
  const onDrop      = () => {
    const from = dragFrom.current; const to = dragTo.current;
    setDragOver(null);
    if (!from || !to || from === to) return;
    const list = [...nav];
    const fi = list.findIndex(n => n.to === from);
    const ti = list.findIndex(n => n.to === to);
    const [moved] = list.splice(fi, 1);
    list.splice(ti, 0, moved);
    setNav(list);
    saveNav(list);
    dragFrom.current = null; dragTo.current = null;
  };

  return (
    <div className="min-h-screen flex">
      <aside className="w-60 bg-gray-900 text-white flex flex-col shrink-0">
        <div className="p-5 border-b border-gray-800">
          <span className="font-bold text-lg">LMS Admin</span>
          <p className="text-xs text-gray-400 mt-1 truncate">{user?.email}</p>
        </div>
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.to}
                draggable
                onDragStart={() => onDragStart(item.to)}
                onDragOver={e => onDragOver(e, item.to)}
                onDragEnd={onDragEnd}
                onDrop={onDrop}
                className={`rounded-lg transition-all ${dragOver === item.to ? 'ring-2 ring-indigo-400 ring-offset-1 ring-offset-gray-900' : ''}`}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-grab active:cursor-grabbing ${
                      isActive ? 'bg-primary-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                    }`
                  }
                >
                  <Icon size={16} className="shrink-0" />
                  <span className="flex-1">{item.label}</span>
                  <GripVertical size={14} className="text-gray-600 select-none" />
                </NavLink>
              </div>
            );
          })}

          {/* 要件管理 */}
          <div>
            <button
              onClick={() => setReqOpen(v => !v)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                inRequirements ? 'bg-primary-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <ClipboardList size={16} className="shrink-0" />
              <span className="flex-1 text-left">要件管理</span>
              {reqOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            {reqOpen && (
              <div className="ml-3 mt-1 border-l border-gray-700 pl-3 space-y-0.5">
                {DOC_SUBNAV.map((item) => (
                  <NavLink key={item.to} to={item.to} end={item.exact}
                    className={({ isActive }) =>
                      `block px-2 py-1.5 rounded text-xs transition-colors ${
                        isActive ? 'bg-gray-700 text-white font-semibold' : 'text-gray-500 hover:bg-gray-800 hover:text-gray-300'
                      }`
                    }>
                    {item.label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        </nav>
        <div className="p-4 border-t border-gray-800">
          <button onClick={logout} className="w-full flex items-center gap-2 text-sm text-gray-400 hover:text-white px-3 py-2">
            <LogOut size={15} />
            Đăng xuất
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        <div className="w-full px-8 py-8">{children}</div>
      </main>
    </div>
  );
}

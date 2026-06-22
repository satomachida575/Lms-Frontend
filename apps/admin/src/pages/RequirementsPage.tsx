import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { DocSearchDrawer } from '../components/DocSearchDrawer';

const STATE_KEY = 'req-page-state';

interface SavedState {
  search: string;
  moduleFilter: string;
  stageFilter: string;
  overallFilter: string;
  scroll: number;
}

function loadState(): Partial<SavedState> {
  try { return JSON.parse(sessionStorage.getItem(STATE_KEY) || '{}'); } catch { return {}; }
}
function saveState(s: SavedState) {
  sessionStorage.setItem(STATE_KEY, JSON.stringify(s));
}

type VStage = 'req' | 'spec' | 'design' | 'detail' | 'impl' | 'ut' | 'it' | 'st' | 'uat';
type Status = 'done' | 'partial' | 'todo' | 'na';

interface Requirement {
  id: string;
  module: string;
  moduleNo: number;
  name: string;
  role: string;
  note?: string;
  stages: Record<VStage, Status>;
}

const MODULE_PREFIX_LEGEND = [
  { prefix: 'UM', full: 'User Management & Authentication' },
  { prefix: 'CC', full: 'Course Catalog & Marketing (Public)' },
  { prefix: 'ST', full: 'Student Learning (Học viên)' },
  { prefix: 'IN', full: 'Instructor Management (Giảng viên)' },
  { prefix: 'PY', full: 'Payment & Billing (Thanh toán)' },
  { prefix: 'AD', full: 'Admin Management & Reporting' },
  { prefix: 'BL', full: 'Blog (Public)' },
  { prefix: 'INF', full: 'Static Info & Policies (Thông tin & Chính sách)' },
  { prefix: 'SYS', full: 'System & Error Handling' },
];

const MODULES = [
  'Tất cả',
  'M1 — User Management & Auth',
  'M2 — Course Catalog',
  'M3 — Student Learning',
  'M4 — Instructor Management',
  'M5 — Payment & Billing',
  'M6 — Admin Management',
  'M7 — Blog',
  'M8 — Static Info & Policies',
  'M9 — System & Error Handling',
];

// V-model: 要求→要件定義→基本設計→詳細設計→実装→UT→IT→ST→UAT
// docs frozen: req/spec/design/detail = done for all
// impl/ut: per CLAUDE.md module completion
// it: docker integration tests — infra ready, not yet mapped per-RQ → todo
// st: Playwright 29/29 ✅; items marked ✅ in requirements.md = done; rest = todo
// uat: not started → todo; static-only pages = na
const REQUIREMENTS: Requirement[] = [
  // Module 1
  { id: 'UM-01', moduleNo: 1, module: 'M1 — User Management & Auth', name: 'Đăng ký tài khoản', role: 'Student, Instructor', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'UM-02', moduleNo: 1, module: 'M1 — User Management & Auth', name: 'Đăng nhập (web public)', role: 'Student, Instructor', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'UM-03', moduleNo: 1, module: 'M1 — User Management & Auth', name: 'Quên mật khẩu', role: 'Student, Instructor', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'UM-04', moduleNo: 1, module: 'M1 — User Management & Auth', name: 'Xác thực email', role: 'Student, Instructor', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'UM-05', moduleNo: 1, module: 'M1 — User Management & Auth', name: 'Đăng nhập Admin', role: 'Admin', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'UM-06', moduleNo: 1, module: 'M1 — User Management & Auth', name: 'Quản lý hồ sơ học viên', role: 'Student', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'UM-07', moduleNo: 1, module: 'M1 — User Management & Auth', name: 'Quản lý hồ sơ giảng viên', role: 'Instructor', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'UM-08', moduleNo: 1, module: 'M1 — User Management & Auth', name: 'Admin — Quản lý user', role: 'Admin', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'UM-09', moduleNo: 1, module: 'M1 — User Management & Auth', name: 'Admin — Quản lý giảng viên', role: 'Admin', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  // Module 2
  { id: 'CC-01', moduleNo: 2, module: 'M2 — Course Catalog', name: 'Xem trang chủ', role: 'Public', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'CC-02', moduleNo: 2, module: 'M2 — Course Catalog', name: 'Xem danh sách khóa học', role: 'Public', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'CC-03', moduleNo: 2, module: 'M2 — Course Catalog', name: 'Lọc khóa học', role: 'Public', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'CC-04', moduleNo: 2, module: 'M2 — Course Catalog', name: 'Tìm kiếm khóa học', role: 'Public', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'CC-05', moduleNo: 2, module: 'M2 — Course Catalog', name: 'Xem chi tiết khóa học', role: 'Public', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'CC-06', moduleNo: 2, module: 'M2 — Course Catalog', name: 'Xem Pricing / Gói học', role: 'Public', note: 'Trang tĩnh frontend', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'partial', ut: 'na', it: 'na', st: 'todo', uat: 'todo' } },
  // Module 3
  { id: 'ST-01', moduleNo: 3, module: 'M3 — Student Learning', name: 'Student Dashboard', role: 'Student', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'ST-02', moduleNo: 3, module: 'M3 — Student Learning', name: 'Danh sách khóa học của tôi', role: 'Student', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'ST-03', moduleNo: 3, module: 'M3 — Student Learning', name: 'Course Player — Học khóa học', role: 'Student', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'ST-04', moduleNo: 3, module: 'M3 — Student Learning', name: 'Làm Quiz / Bài kiểm tra', role: 'Student', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  // Module 4
  { id: 'IN-01', moduleNo: 4, module: 'M4 — Instructor Management', name: 'Instructor Dashboard', role: 'Instructor', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'IN-02', moduleNo: 4, module: 'M4 — Instructor Management', name: 'Danh sách khóa giảng viên tạo', role: 'Instructor', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'IN-03', moduleNo: 4, module: 'M4 — Instructor Management', name: 'Tạo khóa học mới', role: 'Instructor', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'IN-04', moduleNo: 4, module: 'M4 — Instructor Management', name: 'Sửa thông tin khóa học', role: 'Instructor', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'IN-05', moduleNo: 4, module: 'M4 — Instructor Management', name: 'Quản lý nội dung bài học', role: 'Instructor', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'IN-06', moduleNo: 4, module: 'M4 — Instructor Management', name: 'Quản lý quiz / bài tập', role: 'Instructor', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'IN-07', moduleNo: 4, module: 'M4 — Instructor Management', name: 'Xem học viên & tiến độ', role: 'Instructor', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  // Module 5
  { id: 'PY-01', moduleNo: 5, module: 'M5 — Payment & Billing', name: 'Checkout / Thanh toán', role: 'Student', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'PY-02', moduleNo: 5, module: 'M5 — Payment & Billing', name: 'Payment Success', role: 'Student', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'PY-03', moduleNo: 5, module: 'M5 — Payment & Billing', name: 'Payment Fail', role: 'Student', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'PY-04', moduleNo: 5, module: 'M5 — Payment & Billing', name: 'Lịch sử thanh toán / Billing', role: 'Student', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'PY-05', moduleNo: 5, module: 'M5 — Payment & Billing', name: 'Admin — Quản lý đơn hàng', role: 'Admin', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  // Module 6
  { id: 'AD-01', moduleNo: 6, module: 'M6 — Admin Management', name: 'Admin Dashboard', role: 'Admin', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'done', uat: 'todo' } },
  { id: 'AD-02', moduleNo: 6, module: 'M6 — Admin Management', name: 'Admin — Danh sách khóa học', role: 'Admin', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'done', uat: 'todo' } },
  { id: 'AD-03', moduleNo: 6, module: 'M6 — Admin Management', name: 'Admin — Chi tiết khóa học', role: 'Admin', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'AD-04', moduleNo: 6, module: 'M6 — Admin Management', name: 'Admin — Chỉnh sửa khóa học', role: 'Admin', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'AD-05', moduleNo: 6, module: 'M6 — Admin Management', name: 'Admin — Duyệt / Đổi trạng thái', role: 'Admin', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'AD-06', moduleNo: 6, module: 'M6 — Admin Management', name: 'Admin — Xóa khóa học', role: 'Admin', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'AD-07', moduleNo: 6, module: 'M6 — Admin Management', name: 'Admin — Danh sách bài blog', role: 'Admin', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'AD-08', moduleNo: 6, module: 'M6 — Admin Management', name: 'Admin — Chi tiết bài blog', role: 'Admin', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'AD-09', moduleNo: 6, module: 'M6 — Admin Management', name: 'Admin — Tạo bài blog', role: 'Admin', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'AD-10', moduleNo: 6, module: 'M6 — Admin Management', name: 'Admin — Chỉnh sửa bài blog', role: 'Admin', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  { id: 'AD-11', moduleNo: 6, module: 'M6 — Admin Management', name: 'Admin — Xóa bài blog', role: 'Admin', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'todo', uat: 'todo' } },
  // Module 7
  { id: 'BL-01', moduleNo: 7, module: 'M7 — Blog', name: 'Xem danh sách bài blog', role: 'Public', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'done', uat: 'todo' } },
  { id: 'BL-02', moduleNo: 7, module: 'M7 — Blog', name: 'Xem nội dung chi tiết bài blog', role: 'Public', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'done', uat: 'todo' } },
  // Module 8
  { id: 'INF-01', moduleNo: 8, module: 'M8 — Static Info & Policies', name: 'Xem trang About / Giới thiệu', role: 'Public', note: 'Trang tĩnh frontend', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'partial', ut: 'na', it: 'na', st: 'todo', uat: 'todo' } },
  { id: 'INF-02', moduleNo: 8, module: 'M8 — Static Info & Policies', name: 'Xem FAQ', role: 'Public', note: 'Trang tĩnh frontend', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'partial', ut: 'na', it: 'na', st: 'todo', uat: 'todo' } },
  { id: 'INF-03', moduleNo: 8, module: 'M8 — Static Info & Policies', name: 'Contact / Liên hệ', role: 'Public', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'done', uat: 'todo' } },
  { id: 'INF-04', moduleNo: 8, module: 'M8 — Static Info & Policies', name: 'Xem Terms of Service', role: 'Public', note: 'Trang tĩnh frontend', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'partial', ut: 'na', it: 'na', st: 'todo', uat: 'todo' } },
  { id: 'INF-05', moduleNo: 8, module: 'M8 — Static Info & Policies', name: 'Xem Privacy Policy', role: 'Public', note: 'Trang tĩnh frontend', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'partial', ut: 'na', it: 'na', st: 'todo', uat: 'todo' } },
  { id: 'INF-06', moduleNo: 8, module: 'M8 — Static Info & Policies', name: 'Xem Refund Policy', role: 'Public', note: 'Trang tĩnh frontend', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'partial', ut: 'na', it: 'na', st: 'todo', uat: 'todo' } },
  // Module 9
  { id: 'SYS-01', moduleNo: 9, module: 'M9 — System & Error Handling', name: 'Trang 404', role: 'All', note: 'Backend middleware ✅; frontend static per app', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'done', uat: 'todo' } },
  { id: 'SYS-02', moduleNo: 9, module: 'M9 — System & Error Handling', name: 'Trang 500', role: 'All', note: 'Backend middleware ✅; frontend static per app', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'done', uat: 'todo' } },
  { id: 'SYS-03', moduleNo: 9, module: 'M9 — System & Error Handling', name: 'Trang Maintenance', role: 'All', note: 'Backend middleware ✅; frontend static per app', stages: { req: 'done', spec: 'done', design: 'done', detail: 'done', impl: 'done', ut: 'done', it: 'todo', st: 'done', uat: 'todo' } },
];

const STAGE_LABELS: Record<VStage, { short: string; long: string; group: 'design' | 'impl' | 'test'; docPath?: string }> = {
  req:    { short: '要求',    long: '要求定義',                   group: 'design', docPath: '/requirements/requirements' },
  spec:   { short: '要件定義', long: '要件定義 (Spec)',            group: 'design', docPath: '/requirements/specifications' },
  design: { short: '基本設計', long: '基本設計 (Basic Design)',    group: 'design', docPath: '/requirements/architecture' },
  detail: { short: '詳細設計', long: '詳細設計 (Detail Design)',   group: 'design', docPath: '/requirements/api-design' },
  impl:   { short: '実装',    long: '実装 (Implementation)',       group: 'impl' },
  ut:     { short: 'UT',      long: 'Unit Test',                  group: 'test',   docPath: '/requirements/ut-plan' },
  it:     { short: 'IT',      long: 'Integration Test',           group: 'test',   docPath: '/requirements/it-plan' },
  st:     { short: 'ST',      long: 'System Test (Playwright)',   group: 'test',   docPath: '/requirements/st-plan' },
  uat:    { short: 'UAT',     long: 'User Acceptance Test',       group: 'test',   docPath: '/requirements/uat-plan' },
};

const STATUS_CONFIG: Record<Status, { icon: string; className: string; label: string }> = {
  done:    { icon: '✅', className: 'bg-green-100 text-green-700',   label: 'Done' },
  partial: { icon: '🖥️', className: 'bg-yellow-100 text-yellow-700', label: 'Partial' },
  todo:    { icon: '🔲', className: 'bg-gray-100 text-gray-400',     label: 'Todo' },
  na:      { icon: '—',  className: 'bg-gray-50 text-gray-300',      label: 'N/A' },
};

const STAGES = Object.keys(STAGE_LABELS) as VStage[];
const TEST_STAGES: VStage[] = ['ut', 'it', 'st', 'uat'];

function computeOverall(stages: Record<VStage, Status>): Status {
  const vals = Object.values(stages);
  if (vals.every(v => v === 'done' || v === 'na')) return 'done';
  if (vals.some(v => v === 'todo')) return 'todo';
  return 'partial';
}

export function RequirementsPage() {
  // Restore saved state on mount, save on unmount/navigate-away
  const saved = loadState();
  const [moduleFilter, setModuleFilter] = useState(saved.moduleFilter ?? 'Tất cả');
  const [stageFilter, setStageFilter] = useState<VStage | 'all'>((saved.stageFilter as VStage | 'all') ?? 'all');
  const [overallFilter, setOverallFilter] = useState<'all' | 'done' | 'partial' | 'todo'>((saved.overallFilter as 'all' | 'done' | 'partial' | 'todo') ?? 'all');
  const [search, setSearch] = useState(saved.search ?? '');
  const [showLegend, setShowLegend] = useState(false);
  const [activeDoc, setActiveDoc] = useState<{ id: string; name: string } | null>(null);

  // Keep a ref to current filter values so the unmount cleanup can read them
  const filterRef = useRef({ search, moduleFilter, stageFilter, overallFilter });
  useEffect(() => { filterRef.current = { search, moduleFilter, stageFilter, overallFilter }; });

  useEffect(() => {
    // Restore scroll position
    const main = document.querySelector('main');
    if (main && saved.scroll) {
      setTimeout(() => { main.scrollTop = saved.scroll!; }, 50);
    }
    // Save state on unmount
    return () => {
      const mainEl = document.querySelector('main');
      saveState({ ...filterRef.current, scroll: mainEl?.scrollTop ?? 0 });
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = REQUIREMENTS.filter(r => {
    if (moduleFilter !== 'Tất cả' && r.module !== moduleFilter) return false;
    if (search && !r.id.toLowerCase().includes(search.toLowerCase()) && !r.name.toLowerCase().includes(search.toLowerCase())) return false;
    // stage filter: show RQs that are NOT done/na at that stage (i.e. pending work)
    if (stageFilter !== 'all' && (r.stages[stageFilter] === 'done' || r.stages[stageFilter] === 'na')) return false;
    if (overallFilter !== 'all') {
      const overall = computeOverall(r.stages);
      if (overall !== overallFilter) return false;
    }
    return true;
  });

  const total = REQUIREMENTS.length;
  const doneCount = REQUIREMENTS.filter(r => computeOverall(r.stages) === 'done').length;
  const partialCount = REQUIREMENTS.filter(r => computeOverall(r.stages) === 'partial').length;
  const todoCount = REQUIREMENTS.filter(r => computeOverall(r.stages) === 'todo').length;

  // Count pending per test stage
  const stagePending = (s: VStage) => REQUIREMENTS.filter(r => r.stages[s] === 'todo').length;

  return (
    <div>
      {activeDoc && (
        <DocSearchDrawer
          functionId={activeDoc.id}
          functionName={activeDoc.name}
          onClose={() => setActiveDoc(null)}
        />
      )}
      <div className="mb-5 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">要件管理 — Requirements Tracker</h1>
          <p className="text-sm text-gray-500 mt-1">V-Model: 要求 → 要件定義 → 基本設計 → 詳細設計 → 実装 → UT → IT → ST → UAT</p>
        </div>
        <button
          onClick={() => setShowLegend(v => !v)}
          className="text-xs px-3 py-1.5 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 transition-colors"
        >
          {showLegend ? '▲ Ẩn chú thích' : '▼ Xem chú thích ID'}
        </button>
      </div>

      {/* Prefix legend */}
      {showLegend && (
        <div className="mb-5 bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="font-semibold text-blue-800 mb-3 text-sm">Chú thích mã Function ID</div>
          <div className="grid grid-cols-3 gap-2">
            {MODULE_PREFIX_LEGEND.map(({ prefix, full }) => (
              <div key={prefix} className="flex items-center gap-2">
                <span className="font-mono font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded text-xs w-14 text-center shrink-0">{prefix}</span>
                <span className="text-xs text-blue-700">{full}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-4 gap-4 mb-5">
        <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
          <div className="text-2xl font-bold text-gray-800">{total}</div>
          <div className="text-xs text-gray-500 mt-1">Tổng Requirements</div>
        </div>
        <div
          className={`rounded-xl border p-4 text-center cursor-pointer transition-all ${overallFilter === 'done' ? 'bg-green-200 border-green-400' : 'bg-green-50 border-green-200 hover:bg-green-100'}`}
          onClick={() => setOverallFilter(overallFilter === 'done' ? 'all' : 'done')}
        >
          <div className="text-2xl font-bold text-green-700">{doneCount}</div>
          <div className="text-xs text-green-600 mt-1">✅ Hoàn thành toàn V-model</div>
        </div>
        <div
          className={`rounded-xl border p-4 text-center cursor-pointer transition-all ${overallFilter === 'partial' ? 'bg-yellow-200 border-yellow-400' : 'bg-yellow-50 border-yellow-200 hover:bg-yellow-100'}`}
          onClick={() => setOverallFilter(overallFilter === 'partial' ? 'all' : 'partial')}
        >
          <div className="text-2xl font-bold text-yellow-700">{partialCount}</div>
          <div className="text-xs text-yellow-600 mt-1">🖥️ Partial (frontend static)</div>
        </div>
        <div
          className={`rounded-xl border p-4 text-center cursor-pointer transition-all ${overallFilter === 'todo' ? 'bg-red-200 border-red-400' : 'bg-red-50 border-red-200 hover:bg-red-100'}`}
          onClick={() => setOverallFilter(overallFilter === 'todo' ? 'all' : 'todo')}
        >
          <div className="text-2xl font-bold text-red-700">{todoCount}</div>
          <div className="text-xs text-red-600 mt-1">🔲 Chưa hoàn thành</div>
        </div>
      </div>

      {/* Test stage pending summary */}
      <div className="grid grid-cols-4 gap-3 mb-5">
        {TEST_STAGES.map(s => {
          const pending = stagePending(s);
          const active = stageFilter === s;
          return (
            <button
              key={s}
              onClick={() => setStageFilter(active ? 'all' : s)}
              className={`rounded-xl border p-3 text-center transition-all ${active ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-gray-200 hover:border-indigo-300 hover:bg-indigo-50'}`}
            >
              <div className={`text-xl font-bold ${active ? 'text-white' : pending > 0 ? 'text-red-600' : 'text-green-600'}`}>{pending}</div>
              <div className={`text-xs font-semibold mt-0.5 ${active ? 'text-indigo-100' : 'text-gray-600'}`}>{STAGE_LABELS[s].short} pending</div>
              <div className={`text-xs mt-0.5 ${active ? 'text-indigo-200' : 'text-gray-400'}`}>{STAGE_LABELS[s].long}</div>
            </button>
          );
        })}
      </div>

      {/* Progress bar */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-5">
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>Tiến độ tổng thể (tính theo overall V-model)</span>
          <span>{Math.round((doneCount / total) * 100)}% hoàn thành</span>
        </div>
        <div className="h-3 bg-gray-100 rounded-full overflow-hidden flex">
          <div className="h-full bg-green-500" style={{ width: `${(doneCount / total) * 100}%` }} />
          <div className="h-full bg-yellow-400" style={{ width: `${(partialCount / total) * 100}%` }} />
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
        <div className="flex flex-wrap gap-3 items-center">
          <input
            type="text"
            placeholder="Tìm ID hoặc tên..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm w-48 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
          <select
            value={moduleFilter}
            onChange={e => setModuleFilter(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            {MODULES.map(m => <option key={m}>{m}</option>)}
          </select>

          {/* Stage filter */}
          <div className="flex items-center gap-1 flex-wrap">
            <span className="text-xs text-gray-400 mr-1">Lọc stage pending:</span>
            <button
              onClick={() => setStageFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${stageFilter === 'all' ? 'bg-gray-700 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              Tất cả
            </button>
            {STAGES.map(s => (
              <button
                key={s}
                onClick={() => setStageFilter(stageFilter === s ? 'all' : s)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${stageFilter === s ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                title={STAGE_LABELS[s].long}
              >
                {STAGE_LABELS[s].short}
              </button>
            ))}
          </div>

          <span className="ml-auto text-sm text-gray-400">{filtered.length} / {total}</span>
        </div>
        {stageFilter !== 'all' && (
          <div className="mt-2 text-xs text-indigo-600 bg-indigo-50 rounded-lg px-3 py-1.5">
            Đang hiển thị RQ chưa hoàn thành giai đoạn <strong>{STAGE_LABELS[stageFilter].long}</strong> ({filtered.length} RQ pending)
          </div>
        )}
      </div>

      {/* Table */}
      <div className="text-xs text-gray-400 mb-2 px-1">💡 Click vào bất kỳ dòng nào để xem tài liệu V-model liên quan</div>
      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
        <table className="w-full text-sm min-w-[900px]">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left px-4 py-3 font-semibold text-gray-600 w-20">ID</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Tên chức năng</th>
              <th className="text-left px-3 py-3 font-semibold text-gray-600 w-24">Role</th>
              {/* Design group */}
              <th colSpan={4} className="text-center px-2 py-2 text-xs font-semibold text-purple-600 border-l border-purple-100 bg-purple-50">
                ← Design & Spec →
              </th>
              {/* Impl */}
              <th className="text-center px-2 py-2 text-xs font-semibold text-blue-600 bg-blue-50 border-l border-blue-100">実装</th>
              {/* Test group */}
              <th colSpan={4} className="text-center px-2 py-2 text-xs font-semibold text-green-600 border-l border-green-100 bg-green-50">
                ← Testing →
              </th>
              <th className="text-center px-3 py-3 font-semibold text-gray-600 w-20 border-l border-gray-200">Overall</th>
            </tr>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="px-4 py-2" />
              <th className="px-4 py-2" />
              <th className="px-3 py-2" />
              {(['req', 'spec', 'design', 'detail'] as VStage[]).map(s => (
                <th key={s} className="text-center px-2 py-2 text-xs text-purple-500 font-medium border-l first:border-l-0 border-purple-100">
                  {STAGE_LABELS[s].docPath
                    ? <Link to={STAGE_LABELS[s].docPath!} className="hover:text-purple-800 hover:underline" title={`Xem tài liệu ${STAGE_LABELS[s].long}`}>{STAGE_LABELS[s].short} 🔗</Link>
                    : STAGE_LABELS[s].short}
                </th>
              ))}
              <th className="text-center px-2 py-2 text-xs text-blue-500 font-medium border-l border-blue-100">実装</th>
              {(['ut', 'it', 'st', 'uat'] as VStage[]).map(s => (
                <th key={s} className={`text-center px-2 py-2 text-xs font-medium border-l border-green-100 ${stageFilter === s ? 'text-indigo-600 bg-indigo-50' : 'text-green-500'}`}>
                  {STAGE_LABELS[s].docPath
                    ? <Link to={STAGE_LABELS[s].docPath!} className={`hover:underline ${stageFilter === s ? 'text-indigo-600 hover:text-indigo-800' : 'hover:text-green-700'}`} title={`Xem tài liệu ${STAGE_LABELS[s].long}`}>{STAGE_LABELS[s].short} 🔗</Link>
                    : STAGE_LABELS[s].short}
                </th>
              ))}
              <th className="border-l border-gray-200" />
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={14} className="text-center py-12 text-gray-400">Không có requirement nào phù hợp</td>
              </tr>
            )}
            {filtered.map((r, i) => {
              const overall = computeOverall(r.stages);
              const cfg = STATUS_CONFIG[overall];
              return (
                <tr
                  key={r.id}
                  className={`border-b border-gray-100 hover:bg-indigo-50 transition-colors cursor-pointer ${i % 2 === 0 ? '' : 'bg-gray-50/30'}`}
                  onClick={() => setActiveDoc({ id: r.id, name: r.name })}
                  title={`Click để xem tài liệu liên quan đến ${r.id}`}
                >
                  <td className="px-4 py-3">
                    <span className="font-mono font-bold text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded">{r.id}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-800">{r.name}</div>
                    {r.note && <div className="text-xs text-gray-400 mt-0.5">{r.note}</div>}
                  </td>
                  <td className="px-3 py-3 text-xs text-gray-500">{r.role}</td>
                  {/* Design stages */}
                  {(['req', 'spec', 'design', 'detail'] as VStage[]).map(s => {
                    const sc = STATUS_CONFIG[r.stages[s]];
                    return (
                      <td key={s} className="px-2 py-3 text-center border-l border-purple-50">
                        <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs ${sc.className}`} title={sc.label}>
                          {sc.icon}
                        </span>
                      </td>
                    );
                  })}
                  {/* Impl */}
                  {(() => {
                    const sc = STATUS_CONFIG[r.stages.impl];
                    return (
                      <td className="px-2 py-3 text-center border-l border-blue-50">
                        <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs ${sc.className}`} title={sc.label}>
                          {sc.icon}
                        </span>
                      </td>
                    );
                  })()}
                  {/* Test stages */}
                  {(['ut', 'it', 'st', 'uat'] as VStage[]).map(s => {
                    const sc = STATUS_CONFIG[r.stages[s]];
                    const highlight = stageFilter === s;
                    return (
                      <td key={s} className={`px-2 py-3 text-center border-l border-green-50 ${highlight ? 'bg-indigo-50' : ''}`}>
                        <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs ${sc.className} ${highlight && r.stages[s] === 'todo' ? 'ring-2 ring-indigo-400' : ''}`} title={sc.label}>
                          {sc.icon}
                        </span>
                      </td>
                    );
                  })}
                  <td className="px-3 py-3 text-center border-l border-gray-200">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${cfg.className}`}>
                      {cfg.icon} {overall === 'done' ? 'Done' : overall === 'partial' ? 'Partial' : 'Todo'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Legend */}
      <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200 text-xs text-gray-500 space-y-2">
        <div className="font-semibold text-gray-600">Chú thích ký hiệu</div>
        <div className="grid grid-cols-2 gap-1">
          <span>✅ Done — giai đoạn này hoàn thành</span>
          <span>🖥️ Partial — frontend static (không cần backend API)</span>
          <span>🔲 Todo — chưa thực hiện</span>
          <span>— N/A — không áp dụng cho giai đoạn này</span>
        </div>
        <div className="border-t border-gray-200 pt-2 text-gray-400">
          <strong className="text-gray-500">IT</strong> = Integration Test (Docker + Supertest) ·&nbsp;
          <strong className="text-gray-500">ST</strong> = System Test (Playwright end-to-end) ·&nbsp;
          <strong className="text-gray-500">UAT</strong> = User Acceptance Test ·&nbsp;
          Click card tổng hoặc nút "Stage pending" để lọc nhanh
        </div>
      </div>
    </div>
  );
}

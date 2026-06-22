import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAdminAuth } from './store/auth';
import { AdminLayout } from './components/AdminLayout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { OrdersPage } from './pages/OrdersPage';
import { UsersPage } from './pages/UsersPage';
import { CoursesPage } from './pages/CoursesPage';
import { BlogPage } from './pages/BlogPage';
import { InstructorsPage } from './pages/InstructorsPage';
import { TodoPage } from './pages/TodoPage';
import { BugPage } from './pages/BugPage';
import { RequirementsPage } from './pages/RequirementsPage';
import { DocPage } from './pages/DocPage';

export default function App() {
  const { initialized, user, init } = useAdminAuth();

  useEffect(() => { init(); }, [init]);

  if (!initialized) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-400">Đang tải...</div>;
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <AdminLayout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/users" element={<UsersPage />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/instructors" element={<InstructorsPage />} />
        <Route path="/todo" element={<TodoPage />} />
        <Route path="/bugs" element={<BugPage />} />

        {/* 要件管理 */}
        <Route path="/requirements" element={<RequirementsPage />} />
        <Route path="/requirements/requirements"    element={<DocPage docPath="01_requirements/requirements.md"   title="要求定義 — Requirements" />} />
        <Route path="/requirements/specifications"  element={<DocPage docPath="02_specifications/specifications.md" title="要件定義 — Specifications" />} />
        <Route path="/requirements/architecture"    element={<DocPage docPath="03_basic-design/architecture.md"   title="基本設計 — Architecture" />} />
        <Route path="/requirements/db-design"       element={<DocPage docPath="03_basic-design/db-design.md"      title="基本設計 — DB Design" />} />
        <Route path="/requirements/ui-design"       element={<DocPage docPath="03_basic-design/ui-design.md"      title="基本設計 — UI Design" />} />
        <Route path="/requirements/api-design"      element={<DocPage docPath="04_detail-design/api-design.md"    title="詳細設計 — API Design" />} />
        <Route path="/requirements/component-design" element={<DocPage docPath="04_detail-design/component-design.md" title="詳細設計 — Component Design" />} />
        <Route path="/requirements/ut-plan"         element={<DocPage docPath="05_test/ut-plan.md"   title="UT Plan" />} />
        <Route path="/requirements/ut-result"       element={<DocPage docPath="05_test/ut-result.md" title="UT Result" />} />
        <Route path="/requirements/it-plan"         element={<DocPage docPath="05_test/it-plan.md"   title="IT Plan" />} />
        <Route path="/requirements/st-plan"         element={<DocPage docPath="05_test/st-plan.md"   title="ST Plan" />} />
        <Route path="/requirements/uat-plan"        element={<DocPage docPath="05_test/uat-plan.md"  title="UAT Plan" />} />
        <Route path="/requirements/bug-fix"         element={<DocPage docPath="05_test/bug-fix.md"   title="Bug Fix Log" />} />

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AdminLayout>
  );
}

import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './store/auth';
import { AppLayout } from './components/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { MyCoursesPage } from './pages/MyCoursesPage';
import { CoursePlayerPage } from './pages/CoursePlayerPage';
import { QuizPage } from './pages/QuizPage';
import { BillingPage } from './pages/BillingPage';
import { ProfilePage } from './pages/ProfilePage';

export default function App() {
  const { initialized, user, init } = useAuth();

  useEffect(() => { init(); }, [init]);

  if (!initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-400 text-sm">Đang tải...</div>
      </div>
    );
  }

  if (!user) return null; // init() redirects to login

  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/my-courses" element={<MyCoursesPage />} />
        <Route path="/course/:slug/learn" element={<CoursePlayerPage />} />
        <Route path="/course/:slug/quiz" element={<QuizPage />} />
        <Route path="/billing" element={<BillingPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppLayout>
  );
}

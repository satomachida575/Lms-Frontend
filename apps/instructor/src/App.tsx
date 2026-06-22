import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useInstructorAuth } from './store/auth';
import { InstructorLayout } from './components/InstructorLayout';
import { DashboardPage } from './pages/DashboardPage';
import { CoursesPage } from './pages/CoursesPage';
import { CreateCoursePage } from './pages/CreateCoursePage';
import { LessonsPage } from './pages/LessonsPage';
import { ProfilePage } from './pages/ProfilePage';

export default function App() {
  const { initialized, user, init } = useInstructorAuth();

  useEffect(() => { init(); }, [init]);

  if (!initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-400 text-sm">Đang tải...</div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <InstructorLayout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/courses/new" element={<CreateCoursePage />} />
        <Route path="/courses/:courseId/lessons" element={<LessonsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </InstructorLayout>
  );
}

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';
import ToastContainer from './components/ui/Toast';

// Layouts
import StudentLayout from './layouts/StudentLayout';
import AdminLayout from './layouts/AdminLayout';

// Public Pages
import LandingPage from './pages/landing/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import AdminLoginPage from './pages/auth/AdminLoginPage';
import ActivatePage from './pages/auth/ActivatePage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import AboutPage from './pages/about/AboutPage';

// Student Pages
import DashboardPage from './pages/student/DashboardPage';
import AttendancePage from './pages/student/AttendancePage';
import AptitudePage from './pages/student/AptitudePage';
import TestPage from './pages/student/TestPage';
import ProfilePage from './pages/student/ProfilePage';
import PerformancePage from './pages/student/PerformancePage';
import SupportPage from './pages/student/SupportPage';
import CodingPage from './pages/student/CodingPage';
import CodingWorkspacePage from './pages/student/CodingWorkspacePage';

// Admin Pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminActivationRequestsPage from './pages/admin/AdminActivationRequestsPage';
import AdminStudentsPage from './pages/admin/AdminStudentsPage';
import AdminAttendancePage from './pages/admin/AdminAttendancePage';
import AdminAssessmentsPage from './pages/admin/AdminAssessmentsPage';
import AdminSupportPage from './pages/admin/AdminSupportPage';
import AdminAuditLogsPage from './pages/admin/AdminAuditLogsPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30000,
    },
  },
});

// Route guards
function ProtectedRoute({ children, role }: { children: React.ReactNode; role?: 'student' | 'admin' }) {
  const { isAuthenticated, isLoading, isStudent, isAdmin } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-dim">
        <div className="text-center">
          <div className="w-10 h-10 border-3 border-olive-200 border-t-olive-600 rounded-full animate-spin mx-auto" />
          <p className="text-sm text-text-muted mt-4">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={role === 'admin' ? '/admin/login' : '/login'} replace />;
  }

  if (role === 'student' && !isStudent) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  if (role === 'admin' && !isAdmin) {
    return <Navigate to="/student/dashboard" replace />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/activate" element={<ActivatePage />} />
      <Route path="/activate-account" element={<ActivatePage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/about" element={<AboutPage />} />

      {/* Student Routes */}
      <Route
        path="/student"
        element={
          <ProtectedRoute role="student">
            <StudentLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="aptitude" element={<AptitudePage />} />
        <Route path="test/:id" element={<TestPage />} />
        <Route path="test/:id/result" element={<TestPage />} />
        <Route path="coding" element={<CodingPage />} />
        <Route path="coding/:id" element={<CodingWorkspacePage />} />
        <Route path="performance" element={<PerformancePage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="support" element={<SupportPage />} />
      </Route>

      {/* Admin Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="activation-requests" element={<AdminActivationRequestsPage />} />
        <Route path="students" element={<AdminStudentsPage />} />
        <Route path="attendance" element={<AdminAttendancePage />} />
        <Route path="assessments" element={<AdminAssessmentsPage />} />
        <Route path="support" element={<AdminSupportPage />} />
        <Route path="audit-logs" element={<AdminAuditLogsPage />} />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
          <ToastContainer />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

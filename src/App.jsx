import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from './pages/admin/Dashboard';
import Students from './pages/admin/Students';
import MarkAttendance from './pages/admin/MarkAttendance';
import Reports from './pages/admin/Reports';
import StudentDashboard from './pages/student/Dashboard';
import Profile from './pages/student/Profile';

import UserManagement from './pages/admin/UserManagement';

function AppRoutes() {
  const { user } = useAuth();

  const getDashboardRoute = (role) => {
    if (role === 'admin') return '/admin';
    if (role === 'faculty') return '/faculty';
    if (role === 'student') return '/student';
    return '/login'; // Prevent loop for invalid roles
  };

  const isValidRole = user && ['admin', 'faculty', 'student'].includes(user.role);

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={isValidRole ? <Navigate to={getDashboardRoute(user.role)} /> : <Login />} />
      <Route path="/signup" element={isValidRole ? <Navigate to={getDashboardRoute(user.role)} /> : <Signup />} />

      {/* Admin Routes */}
      <Route
        element={
          <ProtectedRoute requiredRole="admin">
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<UserManagement />} />
        <Route path="/admin/students" element={<Students />} />
        <Route path="/admin/attendance" element={<MarkAttendance />} />
        <Route path="/admin/reports" element={<Reports />} />
      </Route>

      {/* Faculty Routes */}
      <Route
        element={
          <ProtectedRoute requiredRole="faculty">
            <Layout />
          </ProtectedRoute>
        }
      >
        {/* For now, share Admin dashboard/attendance/reports since they show stats and allow marking */}
        <Route path="/faculty" element={<AdminDashboard />} />
        <Route path="/faculty/attendance" element={<MarkAttendance />} />
        <Route path="/faculty/reports" element={<Reports />} />
      </Route>

      {/* Student Routes */}
      <Route
        element={
          <ProtectedRoute requiredRole="student">
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/student/profile" element={<Profile />} />
      </Route>

      {/* Default redirect */}
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: 500,
                boxShadow: 'var(--shadow-lg)',
                padding: '12px 16px',
              },
            }}
          />
          <AppRoutes />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

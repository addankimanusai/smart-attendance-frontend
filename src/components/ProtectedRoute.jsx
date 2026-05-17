import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

export default function ProtectedRoute({ children, requiredRole }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    let fallback = '/student';
    if (user.role === 'admin') fallback = '/admin';
    if (user.role === 'faculty') fallback = '/faculty';
    
    // Prevent infinite loop if fallback is the current path
    if (location.pathname === fallback) {
      return <Navigate to="/login" replace />;
    }
    
    return <Navigate to={fallback} replace />;
  }

  return children;
}

import { Navigate, Outlet } from 'react-router';
import { getStoredSession } from '../services/auth';

interface ProtectedRouteProps {
  allowedRoles?: string[];
}

export default function ProtectedRoute({ allowedRoles = [] }: ProtectedRouteProps) {
  const session = getStoredSession();

  if (!session) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(session.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

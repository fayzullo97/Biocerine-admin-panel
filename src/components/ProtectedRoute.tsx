import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { Role } from '../types';

interface Props {
  role: Role;
  children: React.ReactNode;
}

export default function ProtectedRoute({ role, children }: Props) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) {
    return <Navigate to={user.role === 'super_admin' ? '/super-admin' : '/store'} replace />;
  }
  return <>{children}</>;
}

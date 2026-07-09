import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/xacthuccontext";
import { getRoleKey, getDashboardPathByRole } from "../utils/vaitro";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: string[];
}

const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
  const auth = useAuth();

  if (!auth.isAuthReady) {
    return <div>Loading...</div>;
  }

  if (!auth.user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const roleKey = getRoleKey(auth.user.role);
    if (!allowedRoles.includes(roleKey)) {
      return <Navigate to={getDashboardPathByRole(auth.user.role)} replace />;
    }
  }

  return children;
};

export default ProtectedRoute;

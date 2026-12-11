import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

interface ProtectedRouteProps {
  allowedRole?: "CUSTOMER" | "VENDOR";
}

export default function ProtectedRoute({
  allowedRole,
}: ProtectedRouteProps) {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/customer/login" replace />;
  }

  if (allowedRole && role !== allowedRole) {
    return <Navigate to="/salons" replace />;
  }

  return <Outlet />;
}
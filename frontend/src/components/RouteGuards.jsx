import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";

// Wraps pages that need a logged-in user.
export function ProtectedRoute() {
  const { user, loading } = useAuth();

  // While the app checks the saved token, show nothing instead of
  // bouncing a logged-in user to the login page.
  if (loading) return null;

  if (!user) return <Navigate to="/login" replace />;

  return <Outlet />;
}

// Wraps pages that only administrators can open.
export function AdminRoute() {
  const { user } = useAuth();

  if (user.role !== "Administrator") {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

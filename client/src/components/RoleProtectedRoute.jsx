import { Navigate } from "react-router";
import { useAuth } from "../contexts/authContext";

export default function RoleProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();

  // Wait until auth check is finished
  if (loading) {
    return <div>Loading...</div>; // wait before redirect
  }

  // Not logged in
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Logged in but role not allowed
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/login" replace />;
  }

  // Allowed
  return children;
}
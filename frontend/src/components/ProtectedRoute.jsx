import { Navigate, useLocation } from "react-router";
import { useAuth } from "../context/useAuth";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="app-loader"><span /></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}

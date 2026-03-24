import { useAuth } from "@bunbase/react-sdk";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Spinner } from "../ui/Spinner";

export function AuthGuard() {
  const location = useLocation();
  const { isAuthenticated, loading } = useAuth();
  if (loading)
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner />
      </div>
    );
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;
  return <Outlet />;
}

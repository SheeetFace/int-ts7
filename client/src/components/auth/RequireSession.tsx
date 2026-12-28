import { Navigate, Outlet } from "react-router";
import { useSessionStore } from "../../stores/sessionStore";

export function RequireSession() {
  const nickname = useSessionStore((s) => s.nickname);
  return nickname ? <Outlet /> : <Navigate to="/login" replace />;
}
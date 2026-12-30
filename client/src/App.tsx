import { BrowserRouter, Navigate, Route, Routes, useSearchParams } from "react-router";
import LoginPage from "./pages/LoginPage";
import HomePage from "./pages/HomePage";
import EditorPage from "./pages/EditorPage";
import { RequireSession } from "./components/auth/RequireSession";
import { Toaster } from "./components/ui/sonner";
import { useSessionStore } from "./stores/sessionStore";
import { PendingIndicator } from "./components/layout/PendingIndicator";

function LoginRoute() {
  const nickname = useSessionStore((s) => s.nickname);
  const [params] = useSearchParams();
  const edit = params.get("edit") === "1" && !!nickname;
  if (nickname && !edit) return <Navigate to="/" replace />;
  return <LoginPage edit={edit} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginRoute />} />
        <Route element={<RequireSession />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/b/:boardId" element={<EditorPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster />
      <PendingIndicator />
    </BrowserRouter>
  );
}
import { Navigate, Route, Routes } from "react-router";
import ProtectedRoute from "./components/ProtectedRoute";
import AuthPage from "./pages/AuthPage";
import HomePage from "./pages/HomePage";
import CreatePage from "./pages/CreatePage";
import NoteDetailPage from "./pages/NoteDetailPage";
import MemoryBoard from "./pages/MemoryBoard";
import ActivityPage from "./pages/ActivityPage";
import AskNotesPage from "./pages/AskNotesPage";
import PasswordResetPage from "./pages/PasswordResetPage";
import QuickActions from "./components/QuickActions";

const protectedPage = (page) => <ProtectedRoute>{page}</ProtectedRoute>;

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/signup" element={<AuthPage mode="signup" />} />
        <Route path="/forgot-password" element={<PasswordResetPage />} />
        <Route path="/reset-password/:token" element={<PasswordResetPage />} />
        <Route path="/" element={protectedPage(<HomePage />)} />
        <Route path="/create" element={protectedPage(<CreatePage />)} />
        <Route path="/note/:id" element={protectedPage(<NoteDetailPage />)} />
        <Route path="/memories" element={protectedPage(<MemoryBoard />)} />
        <Route path="/activity" element={protectedPage(<ActivityPage />)} />
        <Route path="/ask" element={protectedPage(<AskNotesPage />)} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <QuickActions />
    </>
  );
}
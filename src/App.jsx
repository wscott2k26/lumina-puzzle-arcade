import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { PlayerProvider } from "@/context/PlayerContext";
import { AuthProvider } from "@/lib/AuthContext";
import AppErrorBoundary from "@/components/lumina/AppErrorBoundary";
import ScrollToTop from "@/components/ScrollToTop";
import PageNotFound from "@/lib/PageNotFound";

const Home = lazy(() => import("@/pages/Home"));
const Daily = lazy(() => import("@/pages/Daily"));
const Profile = lazy(() => import("@/pages/Profile"));
const Leaderboard = lazy(() => import("@/pages/Leaderboard"));
const Privacy = lazy(() => import("@/pages/Privacy"));
const Terms = lazy(() => import("@/pages/Terms"));
const Support = lazy(() => import("@/pages/Support"));
const BlockPuzzle = lazy(() => import("@/pages/BlockPuzzle"));
const Game2048 = lazy(() => import("@/pages/Game2048"));
const MemoryMatch = lazy(() => import("@/pages/MemoryMatch"));
const Quiz = lazy(() => import("@/pages/Quiz"));
const Login = lazy(() => import("@/pages/Login"));
const Register = lazy(() => import("@/pages/Register"));
const ForgotPassword = lazy(() => import("@/pages/ForgotPassword"));
const ResetPassword = lazy(() => import("@/pages/ResetPassword"));

function LoadingScreen() {
  return (
    <div className="lumina-bg fixed inset-0 grid place-items-center text-white">
      <div className="text-center">
        <div className="mx-auto grid h-14 w-14 animate-pulse place-items-center rounded-3xl bg-gradient-to-br from-cyan-300 to-violet-400 text-2xl font-black text-indigo-950">✦</div>
        <p className="mt-3 text-[10px] font-black uppercase tracking-[.28em] text-white/45">Lumina</p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AuthProvider>
        <PlayerProvider>
          <Router>
          <ScrollToTop />
          <Suspense fallback={<LoadingScreen />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/daily" element={<Daily />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/leaderboard" element={<Leaderboard />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/support" element={<Support />} />
              <Route path="/block" element={<BlockPuzzle />} />
              <Route path="/2048" element={<Game2048 />} />
              <Route path="/memory" element={<MemoryMatch />} />
              <Route path="/quiz" element={<Quiz />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="*" element={<PageNotFound />} />
            </Routes>
          </Suspense>
          <Toaster />
          </Router>
        </PlayerProvider>
      </AuthProvider>
    </AppErrorBoundary>
  );
}

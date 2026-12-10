import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { VercelRedirect } from "@/components/VercelRedirect";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { isVercelRuntime } from "@/lib/auth/env";
import { getLiveSiteOrigin } from "@/lib/redirect-config";
import { isImmersiveArcadePath } from "@/modules/arcade";
import { ArcadeGamePage } from "@/pages/ArcadeGamePage";
import { GamesHubPage } from "@/pages/GamesHubPage";
import { HomePage } from "@/pages/HomePage";
import { LeaderboardPage } from "@/pages/LeaderboardPage";
import { LearnPage } from "@/pages/LearnPage";
import { LessonRunnerPage } from "@/pages/LessonRunnerPage";
import { LoginPage } from "@/pages/LoginPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { PracticePage } from "@/pages/PracticePage";
import { ProfilePage } from "@/pages/ProfilePage";
import { ResultsPage } from "@/pages/ResultsPage";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppShell() {
  const { pathname } = useLocation();
  const isImmersiveArcade = isImmersiveArcadePath(pathname);

  const routes = (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/practice" element={<PracticePage />} />
      <Route path="/results" element={<ResultsPage />} />
      <Route path="/learn" element={<LearnPage />} />
      <Route path="/learn/:slug" element={<LessonRunnerPage />} />
      <Route path="/games" element={<GamesHubPage />} />
      <Route path="/games/:slug" element={<ArcadeGamePage />} />
      <Route path="/leaderboard" element={<LeaderboardPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );

  if (isImmersiveArcade) {
    return (
      <main className="h-dvh w-screen overflow-hidden flex flex-col bg-[#0B0E14]">
        {routes}
      </main>
    );
  }

  return (
    <div className="min-h-full flex flex-col pt-[61px]">
      <Navbar />
      <main className="flex-1">{routes}</main>
      <Footer />
    </div>
  );
}

export function App() {
  const vercelRedirectActive = isVercelRuntime();
  const targetOrigin = vercelRedirectActive ? getLiveSiteOrigin() : null;

  if (vercelRedirectActive) {
    return <VercelRedirect targetOrigin={targetOrigin} />;
  }

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <BrowserRouter>
          <AuthProvider>
            <ScrollToTop />
            <AppShell />
          </AuthProvider>
        </BrowserRouter>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

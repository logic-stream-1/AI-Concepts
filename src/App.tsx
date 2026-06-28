import React, { useEffect } from "react";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { LandingPage } from "./components/layout/LandingPage";
import { SignInForm } from "./components/auth/SignInForm";
import { SignUpForm } from "./components/auth/SignUpForm";
import { ForgotPasswordForm } from "./components/auth/ForgotPasswordForm";
import { ConfirmEmail } from "./components/auth/ConfirmEmail";
import { Dashboard } from "./components/layout/Dashboard";
import { LessonView } from "./components/layout/LessonView";
import { UnitCompleteView } from "./components/layout/UnitCompleteView";
import { ProfileView } from "./components/profile/ProfileView";
import { SearchView } from "./components/layout/SearchView";
import { LeaderboardView } from "./components/layout/LeaderboardView";
import { CurriculumGenerator } from "./components/layout/CurriculumGenerator";
import { TopNav } from "./components/layout/TopNav";
import { BottomNav } from "./components/layout/BottomNav";
import { Flame, Database, Terminal, ShieldAlert } from "lucide-react";

// Protected route configurations
const PROTECTED_VIEWS = ["dashboard", "lesson", "unit-complete", "profile", "search", "leaderboard", "curriculum-generator"];

const AppContent: React.FC = () => {
  const { user, activeView, setRoute, isLoading, isPostHogActive } = useAuth();

  // Simulated Middleware Route Protection
  useEffect(() => {
    if (!isLoading && !user && PROTECTED_VIEWS.includes(activeView)) {
      setRoute("sign-in");
    }
  }, [user, activeView, isLoading]);

  if (isLoading) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center p-6 bg-[#fcf8ff]">
        {/* Loading skeleton wrapper */}
        <div className="relative w-16 h-16 mb-4 animate-spin rounded-full border-4 border-slate-100 border-t-secondary"></div>
        <p className="font-mono text-xs uppercase text-secondary font-bold tracking-widest animate-pulse">
          Loading AI Concepts session...
        </p>
      </div>
    );
  }

  // Choose the active view dynamically
  const renderActiveView = () => {
    switch (activeView) {
      case "landing":
        return <LandingPage />;
      case "sign-in":
        return <SignInForm />;
      case "sign-up":
        return <SignUpForm />;
      case "forgot-password":
        return <ForgotPasswordForm />;
      case "confirm-email":
        return <ConfirmEmail />;
      case "dashboard":
        return <Dashboard />;
      case "lesson":
        return <LessonView />;
      case "unit-complete":
        return <UnitCompleteView />;
      case "profile":
        return <ProfileView />;
      case "search":
        return <SearchView />;
      case "leaderboard":
        return <LeaderboardView />;
      case "curriculum-generator":
        return <CurriculumGenerator />;
      default:
        return <LandingPage />;
    }
  };

  const hasBottomNav = PROTECTED_VIEWS.includes(activeView) && activeView !== "lesson" && activeView !== "unit-complete" && activeView !== "curriculum-generator";
  const hasTopNav = PROTECTED_VIEWS.includes(activeView);

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center overflow-x-hidden font-sans">
      
      {/* Desktop Companion Layout (Left telemetry console - hidden on mobile) */}
      <div className="hidden lg:flex flex-col gap-4 max-w-[320px] w-full p-4 h-screen justify-center shrink-0">
        <div className="bg-slate-900 text-slate-100 rounded-2xl border border-slate-800 p-5 shadow-xl flex flex-col gap-3 h-[420px] overflow-hidden">
          
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3 shrink-0">
            <Terminal className="w-5 h-5 text-emerald-400" />
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-mono font-bold text-xs text-slate-100 tracking-wide">
                  PostHog Live Console
                </h3>
                <span className={`text-[9px] font-sans px-1.5 py-0.5 rounded-full font-semibold uppercase tracking-wider ${
                  isPostHogActive 
                    ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30" 
                    : "bg-slate-800 text-slate-400 border border-slate-700"
                }`}>
                  {isPostHogActive ? "Live" : "Sandbox"}
                </span>
              </div>
              <p className="text-[10px] font-sans text-slate-400">
                Live stream of captured microlearning telemetry
              </p>
            </div>
          </div>

          {/* Captured logs stream container */}
          <div 
            id="posthog-visual-log" 
            className="flex-grow overflow-y-auto space-y-2 pr-1 scrollbar-thin scrollbar-thumb-slate-800"
          >
            <div className="text-[10px] font-mono text-slate-500 italic p-2 text-center bg-slate-950 rounded border border-slate-900">
              Interactive logs will populate programmatically as you learn.
            </div>
          </div>

        </div>
      </div>

      {/* Main Core Frame Simulation (Constrained to 480px per layout specification) */}
      <div className="relative w-full max-w-[480px] min-h-screen bg-white shadow-[0_0_50px_rgba(49,46,129,0.06)] border-x border-slate-100/50 flex flex-col justify-start">
        {hasTopNav && <TopNav />}
        
        {/* Active main screen area */}
        <div className="flex-grow flex flex-col relative">
          {renderActiveView()}
        </div>

        {hasBottomNav && <BottomNav />}
      </div>

      {/* Desktop Info block (Right sidebar - hidden on mobile) */}
      <div className="hidden xl:flex flex-col gap-4 max-w-[320px] w-full p-4 h-screen justify-center shrink-0">
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-lg flex flex-col gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h4 className="font-display font-bold text-xs text-primary leading-tight">AI Concepts upskill</h4>
              <span className="text-[9px] font-mono font-bold text-outline">EDTECH STANDARD V2.0</span>
            </div>
          </div>
          
          <p className="text-xs text-on-surface-variant leading-relaxed">
            Every lesson, quiz, and metric matches the production upskilling PRD. Telemetry syncs perfectly to simulate comprehensive evaluation gates.
          </p>

          <div className="bg-[#fcf8ff] p-3 rounded-xl border border-secondary/10 flex items-start gap-2">
            <Database className="w-4.5 h-4.5 text-secondary shrink-0 mt-0.5" />
            <div className="text-[10px] font-mono text-primary leading-normal">
              <strong>Isolated Schema:</strong><br />
              ai_concepts
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

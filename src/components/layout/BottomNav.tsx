import React from "react";
import { useAuth } from "../../contexts/AuthContext";
import { GraduationCap, Search, Trophy, User } from "lucide-react";

export const BottomNav: React.FC = () => {
  const { activeView, setRoute } = useAuth();

  // Determine active tab
  const isLearning = activeView === "dashboard" || activeView === "lesson" || activeView === "unit-complete";
  const isSearch = activeView === "search";
  const isLeaderboard = activeView === "leaderboard";
  const isProfile = activeView === "profile";

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] flex justify-around items-center px-4 py-3 bg-white border-t border-slate-100 shadow-[0_-2px_10px_rgba(49,46,129,0.03)] z-50">
      
      {/* Learning Tab */}
      <button
        onClick={() => setRoute("dashboard")}
        className={`flex flex-col items-center justify-center py-1 px-4 rounded-xl transition-all duration-300 ${
          isLearning
            ? "bg-secondary/10 text-secondary scale-105"
            : "text-on-surface-variant hover:text-secondary"
        }`}
      >
        <GraduationCap className="w-5.5 h-5.5 mb-1 stroke-[2.2px]" />
        <span className="label-caps text-[9px] uppercase font-bold tracking-widest">
          Learning
        </span>
      </button>

      {/* Search Tab */}
      <button
        onClick={() => setRoute("search")}
        className={`flex flex-col items-center justify-center py-1 px-4 rounded-xl transition-all duration-300 ${
          isSearch
            ? "bg-secondary/10 text-secondary scale-105"
            : "text-on-surface-variant hover:text-secondary"
        }`}
      >
        <Search className="w-5.5 h-5.5 mb-1 stroke-[2.2px]" />
        <span className="label-caps text-[9px] uppercase font-bold tracking-widest">
          Search
        </span>
      </button>

      {/* Leaderboard Tab */}
      <button
        onClick={() => setRoute("leaderboard")}
        className={`flex flex-col items-center justify-center py-1 px-4 rounded-xl transition-all duration-300 ${
          isLeaderboard
            ? "bg-secondary/10 text-secondary scale-105"
            : "text-on-surface-variant hover:text-secondary"
        }`}
      >
        <Trophy className="w-5.5 h-5.5 mb-1 stroke-[2.2px]" />
        <span className="label-caps text-[9px] uppercase font-bold tracking-widest">
          Leaderboard
        </span>
      </button>

      {/* Profile Tab */}
      <button
        onClick={() => setRoute("profile")}
        className={`flex flex-col items-center justify-center py-1 px-4 rounded-xl transition-all duration-300 ${
          isProfile
            ? "bg-secondary/10 text-secondary scale-105"
            : "text-on-surface-variant hover:text-secondary"
        }`}
      >
        <User className={`w-5.5 h-5.5 mb-1 stroke-[2.2px] ${isProfile ? "fill-current" : ""}`} />
        <span className="label-caps text-[9px] uppercase font-bold tracking-widest">
          Profile
        </span>
      </button>

    </nav>
  );
};
export default BottomNav;

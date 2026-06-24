import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { Flame, Menu, X, User, LogOut, Award, Search, BookOpen } from "lucide-react";

export const TopNav: React.FC = () => {
  const { user, userProgress, setRoute, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  if (!user) return null;

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-100 px-5 py-3 shadow-[0_2px_10px_rgba(49,46,129,0.02)]">
      <div className="flex items-center justify-between">
        
        {/* Brand info */}
        <button 
          onClick={() => setRoute("dashboard")}
          className="flex items-center gap-2 hover:opacity-80 transition-all text-left"
        >
          <Flame className="w-7 h-7 text-secondary fill-current shrink-0" />
          <span className="font-display font-bold text-lg text-primary tracking-tight">
            AI Concepts
          </span>
        </button>

        {/* Stats and Profile toggle */}
        <div className="flex items-center gap-3">
          {/* Streak Counter */}
          <button 
            onClick={() => setRoute("leaderboard")}
            className="flex items-center gap-1.5 px-3 py-1 bg-[#f6f2fa] border border-outline-variant/30 rounded-full hover:bg-secondary/5 transition-all shadow-sm"
          >
            <Flame className="w-4.5 h-4.5 text-streak-orange fill-current" />
            <span className="font-sans font-bold text-xs text-on-surface">
              {userProgress.streakCount}
            </span>
          </button>

          {/* User Profile Thumbnail */}
          <button
            onClick={() => setRoute("profile")}
            className="w-9 h-9 rounded-full overflow-hidden border-2 border-white ring-2 ring-secondary/20 hover:ring-secondary/50 transition-all cursor-pointer relative"
          >
            <img
              src={user.avatarUrl}
              alt={user.fullName}
              className="w-full h-full object-cover"
            />
          </button>
        </div>

      </div>
    </header>
  );
};
export default TopNav;

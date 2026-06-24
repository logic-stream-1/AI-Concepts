import React from "react";
import { useAuth } from "../../contexts/AuthContext";
import { Trophy, Flame, Zap, Award, Shield, User, ArrowUp } from "lucide-react";

export const LeaderboardView: React.FC = () => {
  const { leaderboard, userProgress, user } = useAuth();

  // Sort leaderboard entries by points descending
  const sortedLeaderboard = [...leaderboard].sort((a, b) => b.points - a.points);

  return (
    <div className="flex-grow flex flex-col justify-start px-5 pt-6 pb-24 bg-[#fcf8ff]">
      
      {/* Title Header */}
      <div className="mb-5 flex justify-between items-center">
        <div>
          <h1 className="headline-md-mobile text-primary font-bold">PM Leaderboard</h1>
          <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
            Upskill alongside leading Product Managers globally.
          </p>
        </div>
        <Trophy className="w-8 h-8 text-secondary shrink-0 fill-current opacity-20" />
      </div>

      {/* Motivational Stats Summary */}
      <div className="bg-gradient-to-r from-primary to-secondary p-5 rounded-2xl text-white mb-6 shadow-md flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] uppercase font-mono tracking-widest text-slate-200">YOUR UPSKILL RANKING</span>
          <h3 className="font-display font-extrabold text-2xl">Top 10% Tier</h3>
          <span className="text-[11px] text-purple-100 font-sans mt-0.5">
            Keep completing lessons to surpass the Lead PM of CRED!
          </span>
        </div>
        
        <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg border border-white/15">
          <Zap className="w-5 h-5 fill-current text-streak-orange" />
          <div className="flex flex-col text-right">
            <span className="font-sans font-extrabold text-sm">{userProgress.points}</span>
            <span className="text-[8px] font-mono opacity-80 uppercase font-semibold">PTS</span>
          </div>
        </div>
      </div>

      {/* Leaderboard list container */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-[0_2px_10px_rgba(49,46,129,0.01)] overflow-hidden flex flex-col divide-y divide-slate-50">
        
        {sortedLeaderboard.map((entry, index) => {
          const isUser = entry.isCurrentUser;
          const rank = index + 1;

          // Rank decorators
          let rankDisplay: React.ReactNode = <span className="font-mono font-bold text-xs text-outline">{rank}</span>;
          if (rank === 1) {
            rankDisplay = <Trophy className="w-5 h-5 text-amber-500 fill-current" />;
          } else if (rank === 2) {
            rankDisplay = <Award className="w-5 h-5 text-slate-400 fill-current" />;
          } else if (rank === 3) {
            rankDisplay = <Shield className="w-5 h-5 text-amber-700 fill-current" />;
          }

          return (
            <div
              key={entry.id}
              className={`p-3.5 flex items-center justify-between transition-colors ${
                isUser ? "bg-secondary/5 font-semibold" : "hover:bg-slate-50"
              }`}
            >
              {/* Rank and user info block */}
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-6 flex justify-center shrink-0">
                  {rankDisplay}
                </div>

                {/* Avatar thumbnail */}
                <div className="w-9 h-9 rounded-full overflow-hidden border border-slate-100 shrink-0 bg-slate-100 relative">
                  {isUser && user?.avatarUrl ? (
                    <img 
                      src={user.avatarUrl} 
                      alt={user.fullName} 
                      className="w-full h-full object-cover" 
                    />
                  ) : entry.avatarUrl ? (
                    <img 
                      src={entry.avatarUrl} 
                      alt={entry.name} 
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-secondary text-white font-bold text-sm">
                      {entry.name.charAt(0)}
                    </div>
                  )}
                </div>

                {/* Name */}
                <div className="min-w-0 flex flex-col">
                  <span className={`text-xs tracking-tight text-primary font-display line-clamp-1 ${isUser ? "font-bold text-secondary" : "font-semibold"}`}>
                    {isUser && user ? user.fullName : entry.name}
                    {isUser && (
                      <span className="ml-1.5 text-[8px] bg-secondary text-white font-mono uppercase font-extrabold px-1 rounded">
                        YOU
                      </span>
                    )}
                  </span>
                  <span className="text-[9px] font-sans text-on-surface-variant line-clamp-1">
                    {isUser ? "Premium Member (Upskilling)" : "Premium Member"}
                  </span>
                </div>
              </div>

              {/* Stats right block */}
              <div className="flex items-center gap-3 shrink-0">
                {/* Streak flame */}
                <div className="flex items-center gap-0.5">
                  <Flame className="w-4 h-4 text-streak-orange fill-current" />
                  <span className="font-mono text-xs font-bold text-on-surface">
                    {isUser ? userProgress.streakCount : entry.streak}
                  </span>
                </div>

                {/* Points count */}
                <div className="text-right w-16">
                  <span className="font-mono text-xs font-bold text-primary">
                    {isUser ? userProgress.points : entry.points}
                  </span>
                  <span className="text-[8px] font-mono text-outline block leading-none font-semibold">PTS</span>
                </div>
              </div>

            </div>
          );
        })}

      </div>

      {/* Up arrow indicator bottom helper */}
      <div className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-outline font-semibold font-mono">
        <ArrowUp className="w-3.5 h-3.5 text-secondary animate-bounce" />
        <span>Ranks update programmatically across sessions</span>
      </div>

    </div>
  );
};
export default LeaderboardView;

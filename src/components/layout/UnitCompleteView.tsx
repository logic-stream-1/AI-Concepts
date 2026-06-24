import React, { useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { courseContent } from "../../content/ai-concepts";
import { Award, Sparkles, Flame, Share2, Compass, Check } from "lucide-react";

export const UnitCompleteView: React.FC = () => {
  const { activeUnitId, userProgress, setRoute, triggerPostHog, incrementStreak } = useAuth();

  const unit = courseContent.units.find(u => u.id === activeUnitId);

  // Automatically trigger celebration updates on mount
  useEffect(() => {
    if (unit) {
      triggerPostHog("quiz_answered", { correct: true }); // make sure it captures the success state
      incrementStreak(); // increment the user streak count
    }
  }, [activeUnitId]);

  if (!unit) {
    return (
      <div className="p-8 text-center text-on-surface">
        <p>Unit not found.</p>
        <button onClick={() => setRoute("dashboard")} className="mt-4 text-secondary font-bold underline">
          Return to Dashboard
        </button>
      </div>
    );
  }

  // Get key concepts or fallback to standard strings
  const concept1 = unit.keyConcepts[0] || "LLM core probabilities";
  const concept2 = unit.keyConcepts[1] || "Autonomous loop boundaries";
  const concept3 = unit.keyConcepts[2] || "Statistical test sets";

  // Build the share text matching the prompt's requested template exactly!
  const shareText = `I just completed "${unit.title}" on the AI Concepts for PMs app.

Learned:
• ${concept1}
• ${concept2}
• ${concept3}

Streak: ${userProgress.streakCount + 1} days 🔥

AI concepts explained for PMs — no math required.
Try it free: ${window.location.origin}`;

  const handleShare = (method: "clipboard" | "native") => {
    navigator.clipboard.writeText(shareText);
    alert("Pradeep! Complete share text successfully copied to clipboard!");
    triggerPostHog("share_triggered", { 
      streak_count: userProgress.streakCount + 1,
      method: method
    });
  };

  return (
    <div className="flex-grow flex flex-col items-center justify-between px-6 py-12 bg-gradient-to-b from-white to-[#F8FAFC]">
      {/* Top sparkle floating graphics */}
      <div className="relative w-full flex flex-col items-center text-center mt-6">
        <div className="relative mb-6">
          {/* Pulsing ring */}
          <div className="absolute inset-0 bg-secondary/10 rounded-full animate-ping opacity-60"></div>
          
          <div className="relative w-24 h-24 rounded-full bg-secondary text-white flex items-center justify-center shadow-lg shadow-secondary/20">
            <Award className="w-12 h-12" />
          </div>
          
          <div className="absolute -top-1 -right-1 bg-streak-orange text-white w-8 h-8 rounded-full flex items-center justify-center border-4 border-white shadow">
            <Flame className="w-4 h-4 fill-current text-white" />
          </div>
        </div>

        <h1 className="display-lg text-primary tracking-tight font-bold">
          Unit Completed!
        </h1>
        <p className="body-md text-sm text-on-surface-variant font-display mt-1">
          You have mastered "{unit.title}"
        </p>
      </div>

      {/* Rewards Grid */}
      <div className="w-full max-w-[360px] grid grid-cols-2 gap-4 my-8">
        <div className="bg-white p-4 rounded-xl border border-slate-100 text-center shadow-sm flex flex-col items-center">
          <span className="text-2xl font-display font-bold text-secondary">+100</span>
          <span className="label-caps text-[9px] text-outline mt-1 font-bold">Progress Points</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-100 text-center shadow-sm flex flex-col items-center">
          <span className="text-2xl font-display font-bold text-streak-orange flex items-center gap-1">
            +1 <Flame className="w-5 h-5 fill-current" />
          </span>
          <span className="label-caps text-[9px] text-outline mt-1 font-bold">Daily Streak Day</span>
        </div>
      </div>

      {/* Share preview box displaying exact formatted text */}
      <div className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-left mb-6 font-sans relative">
        <div className="absolute top-2 right-2 text-outline">
          <Check className="w-4 h-4 text-emerald-500" />
        </div>
        <p className="text-[10px] uppercase font-mono tracking-wider font-bold text-outline mb-2">
          LinkedIn / Twitter Share Preview:
        </p>
        <div className="text-[11px] text-[#474651] leading-relaxed whitespace-pre-line bg-white p-3 rounded border border-slate-100 font-mono">
          {shareText}
        </div>
      </div>

      {/* Bottom CTA Actions */}
      <div className="w-full flex flex-col gap-3 mt-auto">
        {/* Share CTA */}
        <button
          onClick={() => handleShare("clipboard")}
          className="w-full bg-secondary hover:bg-[#5516be] text-white py-4 rounded-xl font-semibold button-text flex items-center justify-center gap-2 shadow-lg shadow-secondary/15 transition-all duration-200 active:scale-[0.98] cursor-pointer"
        >
          <Share2 className="w-5 h-5" />
          Share Completion on LinkedIn
        </button>

        {/* Return to learning core */}
        <button
          onClick={() => setRoute("dashboard")}
          className="w-full border border-outline-variant hover:bg-slate-50 text-primary py-4 rounded-xl font-semibold button-text transition-all duration-200 active:scale-[0.98] cursor-pointer"
        >
          Continue to Dashboard
        </button>
      </div>

      {/* Footer footprint */}
      <footer className="mt-8">
        <div className="inline-flex items-center gap-1 text-[10px] text-outline font-semibold font-mono">
          <Sparkles className="w-3.5 h-3.5 text-secondary" />
          <span>upskilling standard met successfully</span>
        </div>
      </footer>
    </div>
  );
};
export default UnitCompleteView;

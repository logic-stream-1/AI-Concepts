import React from "react";
import { useAuth } from "../../contexts/AuthContext";
import { Flame, ArrowRight, ShieldCheck, Cpu, Database, Award } from "lucide-react";

export const LandingPage: React.FC = () => {
  const { setRoute } = useAuth();

  return (
    <div className="flex-grow flex flex-col items-center justify-between px-6 py-12 bg-gradient-to-b from-[#fcf8ff] to-[#f8fafc]">
      {/* App Logo & Header */}
      <div className="w-full flex flex-col items-center text-center mt-6">
        <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-secondary/10 text-secondary mb-4 animate-bounce">
          <Flame className="w-10 h-10 fill-current" />
        </div>
        <h1 className="display-lg text-primary tracking-tight">AI Concepts</h1>
        <p className="body-lg text-on-surface-variant max-w-[90%] mt-2">
          Master the future of LLMs — explained through product decisions, not math.
        </p>
      </div>

      {/* Visual Product Teaser Card */}
      <div 
        onClick={() => setRoute("sign-up")}
        className="w-full bg-white rounded-2xl border border-slate-100 p-6 my-8 shadow-[0_4px_20px_rgba(49,46,129,0.04)] hover:shadow-[0_8px_30px_rgba(49,46,129,0.08)] hover:border-secondary/25 transition-all duration-300 cursor-pointer group"
      >
        <span className="label-caps bg-secondary/10 text-secondary px-2.5 py-1 rounded-md">Featured Unit</span>
        <h3 className="headline-md-mobile text-primary mt-3 font-semibold">What LLMs Actually Do</h3>
        <p className="body-md text-on-surface-variant mt-2 text-sm leading-relaxed">
          Autoregressive token predictions define how models hallucinate, why context windows decay, and why you can't query them like SQL databases.
        </p>
        
        {/* Visual Preview */}
        <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-100 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping"></span>
            <span className="text-[10px] font-mono text-outline uppercase tracking-wider">Interactive Prediction</span>
          </div>
          <div className="text-xs text-primary font-medium p-2.5 rounded bg-white border border-slate-200">
            "The capital of France is <span className="text-secondary font-bold underline bg-secondary/5 px-1 rounded">Paris</span>"
          </div>
          <div className="flex gap-2 justify-end mt-1 text-[10px] font-mono">
            <span className="px-2 py-0.5 bg-secondary text-white rounded">Paris (98%)</span>
            <span className="px-2 py-0.5 bg-slate-200 text-slate-500 rounded">Lyon (1.2%)</span>
          </div>
        </div>
      </div>

      {/* Key Highlights */}
      <div className="w-full flex flex-col gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-primary">Designed for Product Managers</p>
            <p className="text-xs text-on-surface-variant">Focuses strictly on operational and vendor decision trees.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center shrink-0">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-primary">Microlearning Format</p>
            <p className="text-xs text-on-surface-variant">5 units, 15 bite-sized lessons, interactive diagnostic quizzes.</p>
          </div>
        </div>
      </div>

      {/* Primary CTAs */}
      <div className="w-full flex flex-col gap-3 mt-auto">
        <button
          onClick={() => setRoute("sign-up")}
          className="w-full bg-secondary hover:bg-secondary-container text-white py-4 rounded-xl font-semibold button-text flex items-center justify-center gap-2 shadow-lg shadow-secondary/15 transition-all duration-200 active:scale-[0.98]"
        >
          Get Started — Try Free
          <ArrowRight className="w-5 h-5" />
        </button>
        <button
          onClick={() => setRoute("sign-in")}
          className="w-full border border-outline-variant hover:bg-slate-50 text-primary py-4 rounded-xl font-semibold button-text transition-all duration-200 active:scale-[0.98]"
        >
          Sign In
        </button>
      </div>

      {/* Footer */}
      <footer className="mt-8 text-center">
        <p className="label-caps text-[9px] text-outline tracking-[0.2em] uppercase">
          Enterprise AI Knowledge Platform © 2026
        </p>
      </footer>
    </div>
  );
};

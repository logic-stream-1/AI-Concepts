import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { Flame, Mail, Lock, User, AlertCircle, ArrowRight, Info } from "lucide-react";

export const SignUpForm: React.FC = () => {
  const { signUp, setRoute } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName) {
      setError("Please enter your full name.");
      return;
    }
    if (!email) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!agreeTerms) {
      setError("You must agree to the Terms of Service & Privacy Policy.");
      return;
    }

    setIsSubmitting(true);
    try {
      await signUp(email, password, fullName);
    } catch (err: any) {
      setError("Failed to create simulated account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-grow flex flex-col justify-start px-6 py-6 bg-[#fcf8ff]">
      {/* Header Area */}
      <header className="relative z-10 flex flex-col items-center pt-4 pb-4">
        <div className="flex items-center gap-1 mb-2">
          <Flame className="w-10 h-10 text-primary fill-current" />
        </div>
        <h1 className="display-lg text-primary text-center">Join AI Concepts</h1>
        <p className="body-md text-on-surface-variant text-center max-w-[90%] mt-1 text-sm leading-relaxed">
          Master the future of product management with AI expertise.
        </p>
      </header>

      {/* Main Form Card */}
      <section className="flex-1 relative z-10">
        <div className="bg-white rounded-xl shadow-[0px_4px_20px_rgba(49,46,129,0.06)] p-6 border border-slate-100">
          
          {error && (
            <div className="flex items-center gap-2 p-3 bg-rose-50 text-error-red rounded-lg border border-rose-100 text-xs mb-4 animate-shake">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name Field */}
            <div className="space-y-1">
              <label className="label-caps text-[11px] text-on-surface-variant uppercase" htmlFor="full-name">
                Full Name
              </label>
              <div className="relative">
                <input
                  id="full-name"
                  type="text"
                  placeholder="e.g. Jane Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-outline-variant focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-none transition-all text-sm font-sans text-on-surface bg-[#fcf8ff]"
                  required
                />
              </div>
            </div>

            {/* Email Field */}
            <div className="space-y-1">
              <label className="label-caps text-[11px] text-on-surface-variant uppercase" htmlFor="email">
                Email Address
              </label>
              <div className="relative">
                <input
                  id="email"
                  type="email"
                  placeholder="jane@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-outline-variant focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-none transition-all text-sm font-sans text-on-surface bg-[#fcf8ff]"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1">
              <label className="label-caps text-[11px] text-on-surface-variant uppercase" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-outline-variant focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-none transition-all text-sm font-sans text-on-surface bg-[#fcf8ff]"
                  required
                />
              </div>
              <div className="flex gap-1.5 items-start mt-1 bg-slate-50 p-2 rounded border border-slate-100">
                <Info className="w-3.5 h-3.5 text-on-surface-variant mt-0.5 shrink-0" />
                <p className="text-[10px] leading-[13px] text-on-surface-variant font-sans">
                  Minimum 8 characters, one uppercase letter, one number, and one special character.
                </p>
              </div>
            </div>

            {/* Confirm Password Field */}
            <div className="space-y-1">
              <label className="label-caps text-[11px] text-on-surface-variant uppercase" htmlFor="confirm-password">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="confirm-password"
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-outline-variant focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-none transition-all text-sm font-sans text-on-surface bg-[#fcf8ff]"
                  required
                />
              </div>
            </div>

            {/* Terms Checkbox */}
            <div className="flex items-start gap-2 pt-1">
              <div className="flex items-center h-5">
                <input
                  id="terms"
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="h-4 w-4 rounded border-outline-variant text-secondary focus:ring-secondary cursor-pointer"
                  required
                />
              </div>
              <label className="text-xs text-on-surface-variant leading-snug" htmlFor="terms">
                I agree to the{" "}
                <a className="text-secondary font-semibold hover:underline" href="#">Terms of Service</a>{" "}
                and{" "}
                <a className="text-secondary font-semibold hover:underline" href="#">Privacy Policy</a>.
              </label>
            </div>

            {/* Submit & Navigation */}
            <div className="pt-2 space-y-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-secondary hover:bg-secondary-container text-white py-4 rounded-xl font-semibold button-text shadow-lg active:scale-95 transition-all duration-200 flex items-center justify-center gap-1"
              >
                {isSubmitting ? "Creating Account..." : "Create Account"}
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
              
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setRoute("sign-in")}
                  className="font-semibold text-sm text-secondary hover:text-primary transition-colors flex items-center gap-1"
                >
                  Already have an account? <span className="font-bold underline">Sign In</span>
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Social Proof Row */}
        <div className="mt-6 px-1">
          <div className="flex items-center justify-center gap-2 opacity-80">
            <div className="flex -space-x-2.5">
              <img 
                className="w-8 h-8 rounded-full border-2 border-white object-cover" 
                alt="PM profile 1" 
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120" 
              />
              <img 
                className="w-8 h-8 rounded-full border-2 border-white object-cover" 
                alt="PM profile 2" 
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120" 
              />
              <img 
                className="w-8 h-8 rounded-full border-2 border-white object-cover" 
                alt="PM profile 3" 
                src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120" 
              />
            </div>
            <p className="text-[11px] font-sans text-on-surface-variant font-semibold">
              Join 12,000+ PMs mastering AI
            </p>
          </div>
        </div>
      </section>

      {/* Footer Glossary Tags */}
      <footer className="p-4 mt-auto flex justify-center gap-2 border-t border-slate-100/60 bg-white/20 rounded-xl">
        <span className="bg-slate-100 hover:bg-slate-200 transition-colors text-slate-700 rounded px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider">
          LLM FOUNDATIONS
        </span>
        <span className="bg-slate-100 hover:bg-slate-200 transition-colors text-slate-700 rounded px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider">
          RAG ARCHITECTURE
        </span>
      </footer>
    </div>
  );
};

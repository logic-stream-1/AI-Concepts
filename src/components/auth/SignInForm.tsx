import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { Flame, Mail, Lock, AlertCircle, Sparkles } from "lucide-react";

export const SignInForm: React.FC = () => {
  const { signIn, googleOAuth, setRoute } = useAuth();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email) {
      setError("Please enter your email address.");
      return;
    }
    if (!password || password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (!agreeTerms) {
      setError("You must agree to the Terms of Service & Privacy Policy.");
      return;
    }

    setIsSubmitting(true);
    try {
      await signIn(email, password);
    } catch (err: any) {
      setError("Incorrect email or password simulated.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-grow flex flex-col justify-start px-6 py-8 bg-[#fcf8ff]">
      {/* Brand logo header */}
      <div className="mb-8 text-center">
        <div className="flex items-center justify-center mb-2">
          <Flame className="w-12 h-12 text-secondary fill-current animate-pulse" />
        </div>
        <h1 className="display-lg text-primary tracking-tight">AI Concepts</h1>
        <p className="body-md text-on-surface-variant mt-1 text-sm">
          Master the future of LLMs
        </p>
      </div>

      {/* Auth Card */}
      <div className="w-full bg-white rounded-xl shadow-[0px_4px_20px_rgba(49,46,129,0.06)] p-6 border border-slate-100 flex flex-col gap-5">
        
        {error && (
          <div className="flex items-center gap-2 p-3 bg-rose-50 text-error-red rounded-lg border border-rose-100 text-xs animate-shake">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Email field */}
          <div className="flex flex-col gap-1">
            <label 
              htmlFor="email"
              className={`label-caps text-[11px] transition-colors duration-200 ${emailFocused ? "text-secondary" : "text-on-surface-variant"}`}
            >
              EMAIL ADDRESS
            </label>
            <div className="relative">
              <input
                id="email"
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => setEmailFocused(true)}
                onBlur={() => setEmailFocused(false)}
                className={`w-full px-4 py-3 rounded-lg border text-sm font-sans bg-[#fcf8ff] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary ${
                  emailFocused ? "border-secondary" : "border-outline-variant"
                }`}
                required
              />
            </div>
          </div>

          {/* Password field */}
          <div className="flex flex-col gap-1">
            <div className="flex justify-between items-center">
              <label 
                htmlFor="password"
                className={`label-caps text-[11px] transition-colors duration-200 ${passwordFocused ? "text-secondary" : "text-on-surface-variant"}`}
              >
                PASSWORD
              </label>
              <button 
                type="button"
                onClick={() => setRoute("forgot-password")}
                className="text-xs font-semibold text-secondary hover:underline transition-all"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setPasswordFocused(true)}
                onBlur={() => setPasswordFocused(false)}
                className={`w-full px-4 py-3 rounded-lg border text-sm font-sans bg-[#fcf8ff] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary ${
                  passwordFocused ? "border-secondary" : "border-outline-variant"
                }`}
                required
              />
            </div>
          </div>

          {/* Submit Sign In */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-secondary hover:bg-secondary-container text-white py-4 rounded-xl font-semibold button-text shadow-md hover:brightness-110 active:scale-[0.98] transition-all duration-200 mt-2 flex justify-center items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 py-1">
          <div className="h-[1px] flex-1 bg-outline-variant"></div>
          <span className="label-caps text-xs text-outline font-semibold">OR</span>
          <div className="h-[1px] flex-1 bg-outline-variant"></div>
        </div>

        {/* Social Google Auth */}
        <button
          onClick={googleOAuth}
          className="w-full border border-outline-variant bg-white py-3.5 rounded-xl font-semibold button-text text-on-surface flex items-center justify-center gap-3 hover:bg-slate-50 transition-colors duration-200"
        >
          <svg height="18" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"></path>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 12-4.53z" fill="#EA4335"></path>
          </svg>
          Continue with Google
        </button>

        {/* Bottom swap link */}
        <p className="text-center text-sm text-on-surface-variant font-sans mt-1">
          Don't have an account?{" "}
          <button 
            onClick={() => setRoute("sign-up")}
            className="text-secondary font-bold hover:underline"
          >
            Sign Up
          </button>
        </p>
      </div>

      {/* Compliance / Terms block */}
      <div className="mt-8 w-full flex flex-col items-center gap-4">
        <label className="flex items-start gap-3 cursor-pointer group">
          <div className="relative flex items-center pt-0.5">
            <input
              id="terms"
              type="checkbox"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="h-5 w-5 rounded border-outline-variant text-secondary focus:ring-secondary/20 transition-all cursor-pointer"
            />
          </div>
          <span className="text-xs leading-relaxed text-on-surface-variant group-hover:text-primary transition-colors">
            By signing in, I agree to the{" "}
            <a href="#" className="text-primary font-bold hover:underline">Terms of Service</a> and{" "}
            <a href="#" className="text-primary font-bold hover:underline">Privacy Policy</a>.
          </span>
        </label>

        {/* Shimmer ambient page indicators */}
        <div className="mt-6 flex gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-secondary"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-secondary/30"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-secondary/15"></div>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-auto pt-10 text-center">
        <p className="label-caps text-[10px] text-outline tracking-[0.2em] uppercase">
          Enterprise AI Knowledge Platform © 2026
        </p>
      </footer>
    </div>
  );
};

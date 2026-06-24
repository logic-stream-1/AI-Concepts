import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { Flame, Mail, ArrowLeft, CheckCircle2 } from "lucide-react";

export const ForgotPasswordForm: React.FC = () => {
  const { resetPassword, setRoute } = useAuth();
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    await resetPassword(email);
    setIsLoading(false);
    setIsSubmitted(true);
  };

  return (
    <div className="flex-grow flex flex-col justify-center px-6 py-12 bg-[#fcf8ff]">
      {/* Back button */}
      <div className="mb-4">
        <button
          onClick={() => setRoute("sign-in")}
          className="flex items-center gap-2 text-sm font-semibold text-secondary hover:text-primary transition-colors focus:outline-none"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Sign In
        </button>
      </div>

      <div className="w-full bg-white rounded-xl shadow-[0px_4px_20px_rgba(49,46,129,0.06)] p-6 border border-slate-100 text-center">
        <div className="flex justify-center mb-4">
          <div className="w-12 h-12 rounded-full bg-secondary/10 text-secondary flex items-center justify-center">
            <Flame className="w-6 h-6 fill-current" />
          </div>
        </div>

        {!isSubmitted ? (
          <>
            <h2 className="headline-md text-primary mb-2">Forgot Password?</h2>
            <p className="body-md text-sm text-on-surface-variant mb-6">
              Enter your email address below, and we'll send you a simulated link to reset your account credentials.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4 text-left">
              <div className="flex flex-col gap-1">
                <label className="label-caps text-[11px] text-on-surface-variant uppercase" htmlFor="forgot-email">
                  Email Address
                </label>
                <div className="relative">
                  <input
                    id="forgot-email"
                    type="email"
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-outline-variant focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-none text-sm bg-[#fcf8ff]"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-secondary hover:bg-secondary-container text-white py-3.5 rounded-xl font-semibold button-text transition-all duration-200 active:scale-[0.98]"
              >
                {isLoading ? "Sending Instructions..." : "Send Reset Link"}
              </button>
            </form>
          </>
        ) : (
          <div className="flex flex-col items-center py-4">
            <CheckCircle2 className="w-12 h-12 text-success-green mb-3" />
            <h2 className="headline-md text-primary mb-2">Check Your Email</h2>
            <p className="body-md text-sm text-on-surface-variant mb-6">
              We have dispatched a secure password reset link to <strong className="text-primary">{email}</strong>. Please check your simulated inbox.
            </p>
            <button
              onClick={() => setRoute("sign-in")}
              className="w-full bg-secondary hover:bg-secondary-container text-white py-3 rounded-xl font-semibold button-text"
            >
              Sign In
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

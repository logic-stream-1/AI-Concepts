import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { Mail, Check, ArrowRight, Sparkles } from "lucide-react";

export const ConfirmEmail: React.FC = () => {
  const { confirmEmail, triggerPostHog } = useAuth();
  const [resending, setResending] = useState(false);
  const [resendText, setResendText] = useState("Resend");

  const handleResend = () => {
    setResending(true);
    setResendText("Sending...");
    triggerPostHog("share_triggered", { method: "native" }); // simulate custom capture event

    setTimeout(() => {
      setResendText("Sent!");
      setResending(false);
      setTimeout(() => {
        setResendText("Resend");
      }, 2000);
    }, 1500);
  };

  return (
    <div className="flex-grow flex flex-col justify-between px-6 py-12 bg-[#F8FAFC]">
      {/* Top micro progress bar */}
      <div className="w-full h-1.5 bg-slate-100 overflow-hidden fixed top-0 left-0 z-50">
        <div className="h-full w-1/4 bg-gradient-to-r from-primary to-secondary animate-pulse"></div>
      </div>

      <div className="flex-grow flex flex-col items-center justify-center">
        {/* Verification Card */}
        <div className="w-full bg-white rounded-2xl p-6 shadow-[0px_4px_20px_rgba(49,46,129,0.06)] flex flex-col items-center text-center border border-slate-100">
          
          {/* Animated custom visual email icon container */}
          <div className="relative w-28 h-28 flex items-center justify-center bg-slate-50 rounded-full mb-6 shadow-inner ring-4 ring-secondary/5">
            <div className="absolute inset-0 bg-secondary/5 rounded-full animate-ping opacity-70"></div>
            
            <Mail className="w-14 h-14 text-secondary fill-current opacity-90" />
            
            {/* Small check bubble top-right */}
            <div className="absolute -top-1 -right-1 w-8 h-8 bg-success-green rounded-full flex items-center justify-center border-4 border-white shadow-md animate-bounce">
              <Check className="w-4 h-4 text-white stroke-[3px]" />
            </div>
          </div>

          {/* Core Content Heading */}
          <h1 className="headline-md text-primary tracking-tight mb-2 font-bold">
            Check your email
          </h1>
          <p className="body-md text-sm text-on-surface-variant leading-relaxed max-w-[95%] mb-6">
            We've sent a confirmation link to your email address. Please click the link to activate your account and start learning.
          </p>

          {/* Primary CTA */}
          <button
            onClick={confirmEmail}
            className="w-full bg-secondary hover:bg-[#5516be] text-white py-4 rounded-xl font-semibold button-text shadow-lg hover:shadow-secondary/20 transition-all active:scale-95 duration-200 flex items-center justify-center gap-2 group cursor-pointer"
          >
            Go to Sign In
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>

          {/* Resend Logic */}
          <div className="mt-4 pt-2">
            <p className="text-sm text-on-surface-variant">
              Didn't receive the email?{" "}
              <button
                onClick={handleResend}
                disabled={resending || resendText === "Sent!"}
                className="text-secondary font-bold hover:underline active:opacity-70 transition-all ml-1 cursor-pointer"
              >
                {resendText}
              </button>
            </p>
          </div>

          {/* Divider & Status Badge */}
          <div className="w-full border-t border-slate-100 pt-5 mt-6 flex justify-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#f6f2fa] border border-outline-variant/30 rounded-lg shadow-sm">
              <span className="label-caps text-[10px] text-primary/80 font-bold uppercase tracking-widest">
                Verification Pending
              </span>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-streak-orange opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-streak-orange"></span>
              </span>
            </div>
          </div>

        </div>

        {/* Support Link */}
        <p className="mt-6 text-center text-xs text-outline font-semibold">
          Need help?{" "}
          <a href="#" className="underline text-primary hover:text-secondary transition-colors font-bold">
            Contact Support
          </a>
        </p>
      </div>
    </div>
  );
};

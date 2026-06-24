import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { User, Lock, Calendar, Info, Edit3, Trash2, LogOut, Flame, CheckCircle } from "lucide-react";

export const ProfileView: React.FC = () => {
  const { user, userProgress, updateProfileName, deleteAccount, signOut, triggerPostHog, isSupabaseActive, isPostHogActive } = useAuth();
  const [nameInput, setNameInput] = useState(user?.fullName || "John Doe");
  const [isEditingName, setIsEditingName] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);

  if (!user) return null;

  const handleUpdateProfile = () => {
    updateProfileName(nameInput);
    setIsEditingName(false);
    setSuccessMsg(true);
    setTimeout(() => {
      setSuccessMsg(false);
    }, 2000);
  };

  const handleDeleteAccountConfirm = () => {
    triggerPostHog("account_deleted", { email: user.email });
    deleteAccount();
  };

  // Compute actual curriculum progress
  const totalLessonsCount = 15; // 5 units * 3 lessons each
  const completedCount = userProgress.completedLessons.length;
  const progressPercent = Math.round((completedCount / totalLessonsCount) * 100);

  return (
    <div className="flex-grow flex flex-col justify-start px-5 pt-6 pb-24 bg-[#fcf8ff]">
      
      {/* Dynamic top header strip */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Flame className="w-6 h-6 text-primary fill-current" />
          <h1 className="headline-md-mobile text-primary font-bold">My Profile</h1>
        </div>
        <div className="flex items-center bg-white px-3 py-1 rounded-full border border-slate-100 shadow-sm">
          <Flame className="w-4.5 h-4.5 text-streak-orange fill-current mr-1" />
          <span className="font-sans font-bold text-xs text-on-surface">
            {userProgress.streakCount}
          </span>
        </div>
      </div>

      {/* Profile Hero section */}
      <section className="flex flex-col items-center mb-6 text-center">
        <div className="relative group cursor-pointer">
          <div className="w-28 h-28 rounded-full border-4 border-white shadow-md overflow-hidden bg-slate-200">
            <img 
              className="w-full h-full object-cover" 
              src={user.avatarUrl} 
              alt={user.fullName} 
            />
          </div>
          {/* edit pencil overlap bubble */}
          <button 
            onClick={() => {
              const newUrl = prompt("Enter a new image URL to simulate updating your profile photo:");
              if (newUrl) {
                user.avatarUrl = newUrl;
                triggerPostHog("profile_updated", { avatar: newUrl });
              }
            }}
            className="absolute bottom-0 right-0 bg-secondary text-white p-2 rounded-full shadow-md hover:scale-105 transition-all flex items-center justify-center shrink-0 cursor-pointer"
            title="Update photo URL"
          >
            <Edit3 className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-3">
          <h2 className="headline-md text-on-surface font-bold tracking-tight">
            {user.fullName}
          </h2>
          <span className="inline-block font-mono text-[9px] font-bold tracking-widest bg-secondary/10 text-secondary px-3 py-1 rounded-md uppercase mt-1">
            PREMIUM MEMBER
          </span>
        </div>
      </section>

      {/* Success alert */}
      {successMsg && (
        <div className="flex items-center gap-2 p-3 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-lg text-xs mb-4 animate-fade-in">
          <CheckCircle className="w-4.5 h-4.5" />
          <span>Profile updated successfully!</span>
        </div>
      )}

      {/* Editable information card */}
      <section className="bg-white rounded-xl p-5 border border-slate-100 shadow-[0px_4px_15px_rgba(49,46,129,0.02)] flex flex-col gap-4 mb-6">
        
        {/* Editable Name Field */}
        <div className="flex flex-col gap-1">
          <label className="label-caps text-[10px] text-on-surface-variant font-semibold">
            FULL NAME
          </label>
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <input
              id="edit-name-field"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="font-sans font-medium text-sm text-on-surface bg-transparent border-none focus:ring-0 p-0 w-full focus:outline-none"
              placeholder="Your name"
            />
            <button 
              onClick={() => {
                document.getElementById("edit-name-field")?.focus();
              }}
              className="text-outline hover:text-secondary transition-colors cursor-pointer"
            >
              <Edit3 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Locked secure email field */}
        <div className="flex flex-col gap-1 opacity-80">
          <label className="label-caps text-[10px] text-on-surface-variant font-semibold">
            EMAIL ADDRESS
          </label>
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="font-sans text-sm text-outline font-medium">
              {user.email}
            </span>
            <Lock className="w-4 h-4 text-outline" />
          </div>
        </div>

        {/* Member Since block */}
        <div className="flex flex-col gap-1 pt-1">
          <label className="label-caps text-[10px] text-on-surface-variant font-semibold">
            MEMBER SINCE
          </label>
          <div className="flex items-center gap-2 text-sm text-on-surface font-medium font-sans">
            <Calendar className="w-4.5 h-4.5 text-secondary shrink-0" />
            <span>{user.memberSince}</span>
          </div>
        </div>

      </section>

      {/* Curriculum progress status card */}
      <div className="bg-white border border-slate-100 rounded-xl p-4 flex items-start gap-3 shadow-sm mb-6">
        <Info className="w-5 h-5 text-secondary mt-0.5 shrink-0" />
        <div className="font-sans">
          <p className="font-semibold text-xs text-primary font-display uppercase tracking-wider">
            Curriculum Progress
          </p>
          <p className="text-xs text-on-surface-variant leading-relaxed mt-1">
            You've completed <strong className="text-secondary">{progressPercent}%</strong> of the AI Concepts curriculum. Keep the momentum going!
          </p>
        </div>
      </div>

      {/* Supabase status indicator */}
      {isSupabaseActive && (
        <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4 flex items-start gap-3 shadow-sm mb-4">
          <span className="text-base">☁️</span>
          <div className="font-sans text-left">
            <p className="font-semibold text-xs text-emerald-800 font-display uppercase tracking-wider">
              Supabase Connected
            </p>
            <p className="text-xs text-emerald-700/90 leading-relaxed mt-1">
              Your profile, streaks, and progress points are fully synchronized in real-time with your private isolated schema <strong className="font-mono">ai_concepts</strong>.
            </p>
          </div>
        </div>
      )}

      {/* PostHog status indicator */}
      {isPostHogActive && (
        <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-4 flex items-start gap-3 shadow-sm mb-6">
          <span className="text-base">🦔</span>
          <div className="font-sans text-left">
            <p className="font-semibold text-xs text-amber-800 font-display uppercase tracking-wider">
              PostHog Connected
            </p>
            <p className="text-xs text-amber-700/90 leading-relaxed mt-1">
              Real-time product analytics telemetry and feature flag metrics are being live-streamed safely to your PostHog dashboard.
            </p>
          </div>
        </div>
      )}

      {/* Primary Action Button */}
      <button
        onClick={handleUpdateProfile}
        className="w-full bg-secondary hover:bg-secondary-container text-white font-semibold button-text py-4 rounded-xl shadow-md transition-all duration-200 active:scale-[0.98] cursor-pointer"
      >
        Update Profile
      </button>

      {/* Sign Out Action */}
      <button
        onClick={signOut}
        className="w-full mt-3 border border-outline-variant hover:bg-slate-50 text-slate-700 py-3 rounded-xl font-semibold button-text flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer"
      >
        <LogOut className="w-4 h-4" />
        Sign Out
      </button>

      {/* Danger Zone and permanent Delete Account CTA */}
      <div className="mt-8 flex flex-col items-center gap-3 border-t border-slate-100 pt-6">
        <p className="text-xs text-on-surface-variant font-sans text-center">
          Need to take a break from LLM studies?
        </p>
        <button
          onClick={() => setShowDeleteModal(true)}
          className="text-error-red font-semibold text-xs hover:underline cursor-pointer"
        >
          Delete Account
        </button>
      </div>

      {/* Customized confirmation dialog overlay */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 animate-fade-in">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full border border-slate-100 shadow-xl text-center flex flex-col gap-4 animate-scale-up">
            <h3 className="headline-md text-error-red font-bold font-display">Are you sure?</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed font-sans">
              This will permanently delete all your learning scores, streak counts, progress, and custom profiles. This action cannot be undone.
            </p>
            <div className="flex gap-3 mt-2">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 border border-outline-variant text-[#474651] py-3 rounded-lg text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccountConfirm}
                className="flex-1 bg-error-red text-white py-3 rounded-lg text-xs font-semibold hover:bg-red-700 cursor-pointer"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
export default ProfileView;

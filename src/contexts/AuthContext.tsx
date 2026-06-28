import React, { createContext, useContext, useState, useEffect } from "react";
import { Profile, UserProgress, LeaderboardEntry, CourseContent, Unit } from "../types";
import { supabase, isSupabaseConfigured } from "../supabaseClient";
import { courseContent as defaultCourseContent } from "../content/ai-concepts";
import posthog from "posthog-js";

const posthogKey = (import.meta as any).env.VITE_POSTHOG_KEY;
const posthogHost = (import.meta as any).env.VITE_POSTHOG_HOST || "https://us.i.posthog.com";

export const isPostHogConfigured = !!posthogKey;

if (isPostHogConfigured) {
  posthog.init(posthogKey, {
    api_host: posthogHost,
    autocapture: false,
    capture_pageview: false,
    persistence: "localStorage",
  });
}

interface AuthContextType {
  user: Profile | null;
  userProgress: UserProgress;
  isLoading: boolean;
  isVerifiedPending: boolean;
  activeView: string;
  activeUnitId: string | null;
  activeLessonId: string | null;
  leaderboard: LeaderboardEntry[];
  isSupabaseActive: boolean;
  isPostHogActive: boolean;
  courseContent: CourseContent;
  isGeneratingCurriculum: boolean;
  generateCustomCurriculum: (options: { role: string; goal: string; notes?: string; links?: string[] }) => Promise<string>;
  resetCurriculum: () => void;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<boolean>;
  googleOAuth: () => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  confirmEmail: () => void;
  updateProfileName: (name: string) => void;
  deleteAccount: () => void;
  updateLessonProgress: (unitId: string, lessonId: string) => void;
  updateQuizProgress: (unitId: string, isCorrect: boolean) => void;
  setRoute: (route: string) => void;
  triggerPostHog: (eventName: string, properties?: any) => void;
  incrementStreak: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Initial simulated leaderboard seed data
const INITIAL_LEADERBOARD: LeaderboardEntry[] = [
  { id: "lb-1", name: "Sarah Jenkins (PM @ Stripe)", avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120", streak: 18, points: 1240 },
  { id: "lb-2", name: "Arjun Mehta (Lead PM @ CRED)", avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120", streak: 12, points: 950 },
  { id: "lb-3", name: "Emily Zhao (Product Lead @ Google)", avatarUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=120", streak: 9, points: 780 },
  { id: "currentUser", name: "John Doe", avatarUrl: "", streak: 5, points: 450, isCurrentUser: true },
  { id: "lb-4", name: "Marcus Thorne (Senior PM @ Miro)", avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120", streak: 4, points: 410 },
  { id: "lb-5", name: "Priya Nair (PM @ Razorpay)", avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120", streak: 3, points: 380 }
];

const DEFAULT_PROGRESS: UserProgress = {
  completedLessons: [],
  completedQuizzes: [],
  currentUnitId: "unit-1",
  streakCount: 5,
  points: 450
};

const DEFAULT_PROFILE: Profile = {
  fullName: "John Doe",
  email: "john@example.com",
  avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCxqTzM2gNJSp9x_rlWaFovRcjUtKL3k0DOW-Xf-ckGRYah4DrDRCqUCEJ4jEaXSodvIrd6dKUq-jciDl4KlXJT3-BhigA1JNHt0HAE7g7qFvhIAuXz_ihciRiWtjGgX3rc9fl7b8eTn5oK7zm40re7s8C_tuO5M-91EDxXjm0qCqNHnoOuhOXm2L6tefFweC1XESApC_7KdgksOvS8bbKUTUESVqx7SAycHYwpcMC_IcfZoemI5xsnDQP8Wi7PU6oJAjsk4lVM8Ww",
  memberSince: "October 14, 2023",
  isPremium: true
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<Profile | null>(null);
  const [userProgress, setUserProgress] = useState<UserProgress>(DEFAULT_PROGRESS);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isVerifiedPending, setIsVerifiedPending] = useState<boolean>(false);

  // Router states
  const [activeView, setActiveView] = useState<string>("landing");
  const [activeUnitId, setActiveUnitId] = useState<string | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(INITIAL_LEADERBOARD);

  const [courseContent, setCourseContent] = useState<CourseContent>(defaultCourseContent);
  const [isGeneratingCurriculum, setIsGeneratingCurriculum] = useState<boolean>(false);

  // Simulated & Real PostHog Capture
  const triggerPostHog = (eventName: string, properties?: any) => {
    console.log(`[PostHog Capture] Event: ${eventName}`, properties);
    if (isPostHogConfigured) {
      posthog.capture(eventName, properties);
    }
    const mockLog = document.getElementById("posthog-visual-log");
    if (mockLog) {
      const line = document.createElement("div");
      line.className = "text-[11px] font-mono text-emerald-400 bg-slate-900 border border-slate-800 p-2 rounded mb-1 animate-fade-in";
      line.innerText = `Capture: '${eventName}' ${properties ? JSON.stringify(properties) : ""}`;
      mockLog.appendChild(line);
      mockLog.scrollTop = mockLog.scrollHeight;
    }
  };

  // Fetch Supabase data for an authenticated user
  const syncSupabaseUserData = async (userId: string, userEmail: string) => {
    if (!isSupabaseConfigured || !supabase) return;

    try {
      // 1. Fetch Profile
      const { data: profileData, error: profileErr } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();

      let currentProfile = DEFAULT_PROFILE;

      if (!profileData || profileErr) {
        // Create initial profile in database if missing
        const newProf = {
          id: userId,
          email: userEmail,
          full_name: userEmail.split("@")[0].split(".").map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(" "),
          avatar_url: DEFAULT_PROFILE.avatarUrl,
          member_since: new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
          is_premium: true
        };

        const { error: insertErr } = await supabase.from("profiles").upsert(newProf);
        if (!insertErr) {
          currentProfile = {
            fullName: newProf.full_name,
            email: newProf.email,
            avatarUrl: newProf.avatar_url,
            memberSince: newProf.member_since,
            isPremium: newProf.is_premium
          };
        }
      } else {
        currentProfile = {
          fullName: profileData.full_name,
          email: profileData.email,
          avatarUrl: profileData.avatar_url || DEFAULT_PROFILE.avatarUrl,
          memberSince: profileData.member_since,
          isPremium: profileData.is_premium
        };
      }
      setUser(currentProfile);

      // 2. Fetch User Progress
      const { data: progressData, error: progressErr } = await supabase
        .from("user_progress")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

      let currentProgress = DEFAULT_PROGRESS;

      if (!progressData || progressErr) {
        const newProg = {
          user_id: userId,
          completed_lessons: DEFAULT_PROGRESS.completedLessons,
          completed_quizzes: DEFAULT_PROGRESS.completedQuizzes,
          current_unit_id: DEFAULT_PROGRESS.currentUnitId,
          streak_count: DEFAULT_PROGRESS.streakCount,
          points: DEFAULT_PROGRESS.points,
          last_updated_date: new Date().toLocaleDateString()
        };

        await supabase.from("user_progress").upsert(newProg);
      } else {
        currentProgress = {
          completedLessons: progressData.completed_lessons || [],
          completedQuizzes: progressData.completed_quizzes || [],
          currentUnitId: progressData.current_unit_id || "unit-1",
          currentLessonId: progressData.current_lesson_id || undefined,
          streakCount: progressData.streak_count,
          points: progressData.points,
          lastUpdatedDate: progressData.last_updated_date || undefined
        };
      }
      setUserProgress(currentProgress);

      // 3. Fetch Global Leaderboard and append active user
      const { data: lbData } = await supabase.from("leaderboard").select("*").order("points", { ascending: false });
      let finalLeaderboard = INITIAL_LEADERBOARD;

      if (lbData && lbData.length > 0) {
        finalLeaderboard = lbData.map((item: any) => ({
          id: item.id,
          name: item.name,
          avatarUrl: item.avatar_url || "",
          streak: item.streak,
          points: item.points,
          isCurrentUser: item.is_current_user
        }));
      }

      // Merge current user's performance into the leaderboard list
      const currentUserIndex = finalLeaderboard.findIndex(item => item.isCurrentUser);
      if (currentUserIndex !== -1) {
        finalLeaderboard[currentUserIndex] = {
          id: "currentUser",
          name: currentProfile.fullName,
          avatarUrl: currentProfile.avatarUrl,
          streak: currentProgress.streakCount,
          points: currentProgress.points,
          isCurrentUser: true
        };
      } else {
        finalLeaderboard.push({
          id: "currentUser",
          name: currentProfile.fullName,
          avatarUrl: currentProfile.avatarUrl,
          streak: currentProgress.streakCount,
          points: currentProgress.points,
          isCurrentUser: true
        });
      }

      setLeaderboard(finalLeaderboard);

      if (isPostHogConfigured) {
        posthog.identify(userId, {
          email: userEmail,
          name: currentProfile.fullName,
        });
      }
    } catch (e) {
      console.error("Failed to sync data with Supabase:", e);
    }
  };

  // Sync state with URL hash and LocalStorage on mount
  useEffect(() => {
    let authSubscription: any = null;

    // Hash router check
    const handleHashChange = () => {
      const hash = window.location.hash || "#";

      // If the hash contains access_token, it's a Supabase auth callback (e.g. email confirmation/signup/password reset)
      if (hash.includes("access_token=")) {
        // Prevent routing to landing; keep on dashboard/loading state while session completes processing
        setActiveView("dashboard");
        return;
      }

      const parts = hash.replace("#", "").split("/");
      const root = parts[0] || "landing";

      if (root === "dashboard") {
        setActiveView("dashboard");
        setActiveUnitId(null);
        setActiveLessonId(null);
      } else if (root === "unit" && parts[1]) {
        const uId = parts[1];
        if (parts[2] === "lesson" && parts[3]) {
          setActiveView("lesson");
          setActiveUnitId(uId);
          setActiveLessonId(parts[3]);
          triggerPostHog("lesson_started", { unit: uId, lesson_id: parts[3] });
        } else if (parts[2] === "complete") {
          setActiveView("unit-complete");
          setActiveUnitId(uId);
          setActiveLessonId(null);
        } else {
          setActiveView("dashboard");
          setActiveUnitId(uId);
          setActiveLessonId(null);
        }
      } else if (["profile", "search", "leaderboard", "sign-in", "sign-up", "forgot-password", "confirm-email"].includes(root)) {
        setActiveView(root);
        setActiveUnitId(null);
        setActiveLessonId(null);
      } else {
        setActiveView("landing");
        setActiveUnitId(null);
        setActiveLessonId(null);
      }
    };

    const initSession = async () => {
      // Restore dynamic curriculum if saved in localStorage
      const savedCurriculum = localStorage.getItem("ai_concepts_curriculum");
      if (savedCurriculum) {
        try {
          setCourseContent(JSON.parse(savedCurriculum));
        } catch (e) {
          console.error("Failed to parse saved curriculum", e);
        }
      }

      // 1. If Supabase is configured, initialize session real-time
      if (isSupabaseConfigured && supabase) {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            await syncSupabaseUserData(session.user.id, session.user.email || "");
            if (window.location.hash.includes("access_token=")) {
              setRoute("dashboard");
            }
          } else {
            // No live session, read local cached backup if any
            const savedUser = localStorage.getItem("ai_concepts_user");
            const savedProgress = localStorage.getItem("ai_concepts_progress");
            if (savedUser) setUser(JSON.parse(savedUser));
            if (savedProgress) setUserProgress(JSON.parse(savedProgress));
          }

          // Set up auth changes listener
          const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            if (session?.user) {
              await syncSupabaseUserData(session.user.id, session.user.email || "");
              if (window.location.hash.includes("access_token=")) {
                setRoute("dashboard");
              }
            } else {
              setUser(null);
              setUserProgress(DEFAULT_PROGRESS);
            }
          });
          authSubscription = subscription;
        } catch (e) {
          console.error("Supabase session check error:", e);
        }
      } else {
        // Fallback: LocalStorage simulation Mode
        const savedUser = localStorage.getItem("ai_concepts_user");
        const savedProgress = localStorage.getItem("ai_concepts_progress");

        if (savedUser) {
          setUser(JSON.parse(savedUser));
        }
        if (savedProgress) {
          const parsed = JSON.parse(savedProgress);
          setUserProgress(parsed);
          
          setLeaderboard(prev =>
            prev.map(item =>
              item.isCurrentUser
                ? { ...item, streak: parsed.streakCount, points: parsed.points }
                : item
            )
          );
        } else {
          localStorage.setItem("ai_concepts_progress", JSON.stringify(DEFAULT_PROGRESS));
        }
      }

      window.addEventListener("hashchange", handleHashChange);
      
      // Load UI and set state
      setIsLoading(false);
      handleHashChange();
      triggerPostHog("app_loaded");
    };

    initSession();

    return () => {
      window.removeEventListener("hashchange", handleHashChange);
      if (authSubscription) {
        authSubscription.unsubscribe();
      }
    };
  }, []);

  const setRoute = (route: string) => {
    window.location.hash = route;
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    setIsLoading(true);

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;

        if (data.user) {
          // Initialize live profile and progress tables
          await supabase.from("profiles").upsert({
            id: data.user.id,
            email: email,
            full_name: fullName,
            avatar_url: DEFAULT_PROFILE.avatarUrl,
            member_since: new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
            is_premium: true
          });

          await supabase.from("user_progress").upsert({
            user_id: data.user.id,
            completed_lessons: [],
            completed_quizzes: [],
            current_unit_id: "unit-1",
            streak_count: 5,
            points: 450,
            last_updated_date: new Date().toLocaleDateString()
          });

          triggerPostHog("supabase_signup_completed", { email });
          setIsVerifiedPending(true);
        }
      } catch (err: any) {
        alert(`Supabase SignUp failed: ${err.message || err}`);
      } finally {
        setIsLoading(false);
        setRoute("confirm-email");
      }
    } else {
      // Local Simulation Mode
      await new Promise((resolve) => setTimeout(resolve, 1200));
      
      const newUserProfile: Profile = {
        fullName,
        email,
        avatarUrl: DEFAULT_PROFILE.avatarUrl,
        memberSince: new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
        isPremium: true
      };

      localStorage.setItem("ai_concepts_temp_user", JSON.stringify(newUserProfile));
      setIsVerifiedPending(true);
      setIsLoading(false);
      setRoute("confirm-email");
    }
  };

  const signIn = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;

        if (data.user) {
          await syncSupabaseUserData(data.user.id, data.user.email || email);
          setIsLoading(false);
          setRoute("dashboard");
          return true;
        }
      } catch (err: any) {
        alert(`Supabase SignIn failed: ${err.message || err}`);
        setIsLoading(false);
        return false;
      }
    }

    // Fallback Simulated Sign In
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    const matchingProfile: Profile = {
      ...DEFAULT_PROFILE,
      email: email || "john@example.com",
      fullName: email ? email.split("@")[0].split(".").map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(" ") : "John Doe"
    };

    setUser(matchingProfile);
    localStorage.setItem("ai_concepts_user", JSON.stringify(matchingProfile));
    
    if (isPostHogConfigured) {
      posthog.identify(email || "john@example.com", {
        email: email || "john@example.com",
        name: matchingProfile.fullName,
      });
    }

    setLeaderboard(prev =>
      prev.map(item =>
        item.isCurrentUser
          ? { ...item, name: matchingProfile.fullName, avatarUrl: matchingProfile.avatarUrl }
          : item
      )
    );

    setIsLoading(false);
    setRoute("dashboard");
    return true;
  };

  const googleOAuth = async () => {
    setIsLoading(true);

    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: window.location.origin
          }
        });
        if (error) throw error;
      } catch (err: any) {
        alert(`Supabase Google OAuth failed: ${err.message || err}`);
        setIsLoading(false);
      }
    } else {
      // Simulation
      await new Promise((resolve) => setTimeout(resolve, 800));
      
      setUser(DEFAULT_PROFILE);
      localStorage.setItem("ai_concepts_user", JSON.stringify(DEFAULT_PROFILE));
      
      setLeaderboard(prev =>
        prev.map(item =>
          item.isCurrentUser
            ? { ...item, name: DEFAULT_PROFILE.fullName, avatarUrl: DEFAULT_PROFILE.avatarUrl }
            : item
        )
      );

      setIsLoading(false);
      setRoute("dashboard");
    }
  };

  const signOut = async () => {
    setIsLoading(true);

    if (isPostHogConfigured) {
      posthog.reset();
    }

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.error("Supabase signOut error:", err);
      }
    }

    setUser(null);
    localStorage.removeItem("ai_concepts_user");
    setIsLoading(false);
    setRoute("landing");
  };

  const resetPassword = async (email: string) => {
    setIsLoading(true);

    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/#forgot-password`
        });
        if (error) throw error;
        alert("Verification code or instruction link successfully requested from Supabase!");
      } catch (err: any) {
        alert(`Supabase reset password failed: ${err.message || err}`);
      } finally {
        setIsLoading(false);
      }
    } else {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setIsLoading(false);
      alert("Instructions to reset your password have been simulated. Check your virtual inbox!");
    }
  };

  const confirmEmail = () => {
    setIsLoading(true);
    const tempUser = localStorage.getItem("ai_concepts_temp_user");
    if (tempUser) {
      const parsed = JSON.parse(tempUser);
      setUser(parsed);
      localStorage.setItem("ai_concepts_user", JSON.stringify(parsed));
      
      setLeaderboard(prev =>
        prev.map(item =>
          item.isCurrentUser
            ? { ...item, name: parsed.fullName, avatarUrl: parsed.avatarUrl }
            : item
        )
      );

      localStorage.removeItem("ai_concepts_temp_user");
    } else {
      setUser(DEFAULT_PROFILE);
      localStorage.setItem("ai_concepts_user", JSON.stringify(DEFAULT_PROFILE));
    }
    
    setIsVerifiedPending(false);
    setIsLoading(false);
    setRoute("dashboard");
  };

  const updateProfileName = async (name: string) => {
    if (user) {
      const updated = { ...user, fullName: name };
      setUser(updated);
      localStorage.setItem("ai_concepts_user", JSON.stringify(updated));
      
      setLeaderboard(prev =>
        prev.map(item =>
          item.isCurrentUser ? { ...item, name } : item
        )
      );

      if (isSupabaseConfigured && supabase) {
        try {
          const { data: { user: authUser } } = await supabase.auth.getUser();
          if (authUser) {
            await supabase
              .from("profiles")
              .update({ full_name: name })
              .eq("id", authUser.id);
          }
        } catch (e) {
          console.error("Failed to update profile name on Supabase:", e);
        }
      }

      triggerPostHog("profile_updated", { name });
    }
  };

  const deleteAccount = async () => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (authUser) {
          // Deletes profiles, which cascades to user_progress
          await supabase.from("profiles").delete().eq("id", authUser.id);
          await supabase.auth.signOut();
        }
      } catch (e) {
        console.error("Failed to delete account on Supabase:", e);
      }
    }

    setUser(null);
    setUserProgress(DEFAULT_PROGRESS);
    localStorage.removeItem("ai_concepts_user");
    localStorage.removeItem("ai_concepts_progress");
    setLeaderboard(INITIAL_LEADERBOARD);
    setRoute("landing");
  };

  const updateLessonProgress = async (unitId: string, lessonId: string) => {
    const key = `${unitId}-${lessonId}`;
    if (!userProgress.completedLessons.includes(key)) {
      const updatedLessons = [...userProgress.completedLessons, key];
      const newPoints = userProgress.points + 20;
      
      const newProgress = {
        ...userProgress,
        completedLessons: updatedLessons,
        points: newPoints
      };
      setUserProgress(newProgress);
      localStorage.setItem("ai_concepts_progress", JSON.stringify(newProgress));

      // Sync leaderboard
      setLeaderboard(prev =>
        prev.map(item =>
          item.isCurrentUser ? { ...item, points: newPoints } : item
        )
      );

      if (isSupabaseConfigured && supabase) {
        try {
          const { data: { user: authUser } } = await supabase.auth.getUser();
          if (authUser) {
            await supabase
              .from("user_progress")
              .update({
                completed_lessons: updatedLessons,
                points: newPoints,
                last_updated_date: new Date().toLocaleDateString()
              })
              .eq("user_id", authUser.id);
          }
        } catch (e) {
          console.error("Failed to sync completed lesson to Supabase:", e);
        }
      }

      triggerPostHog("lesson_completed", {
        unit: unitId,
        lesson_id: lessonId,
        time_spent_seconds: Math.floor(Math.random() * 120) + 60
      });
    }
  };

  const updateQuizProgress = async (unitId: string, isCorrect: boolean) => {
    triggerPostHog("quiz_answered", { correct: isCorrect });

    if (isCorrect && !userProgress.completedQuizzes.includes(unitId)) {
      const updatedQuizzes = [...userProgress.completedQuizzes, unitId];
      const newPoints = userProgress.points + 100;
      
      const newProgress = {
        ...userProgress,
        completedQuizzes: updatedQuizzes,
        points: newPoints
      };
      setUserProgress(newProgress);
      localStorage.setItem("ai_concepts_progress", JSON.stringify(newProgress));

      // Sync leaderboard
      setLeaderboard(prev =>
        prev.map(item =>
          item.isCurrentUser ? { ...item, points: newPoints } : item
        )
      );

      if (isSupabaseConfigured && supabase) {
        try {
          const { data: { user: authUser } } = await supabase.auth.getUser();
          if (authUser) {
            await supabase
              .from("user_progress")
              .update({
                completed_quizzes: updatedQuizzes,
                points: newPoints,
                last_updated_date: new Date().toLocaleDateString()
              })
              .eq("user_id", authUser.id);
          }
        } catch (e) {
          console.error("Failed to sync quiz completion to Supabase:", e);
        }
      }
    }
  };

  const incrementStreak = async () => {
    const newStreak = userProgress.streakCount + 1;
    const newProgress = {
      ...userProgress,
      streakCount: newStreak
    };
    setUserProgress(newProgress);
    localStorage.setItem("ai_concepts_progress", JSON.stringify(newProgress));

    // Sync leaderboard
    setLeaderboard(prev =>
      prev.map(item =>
        item.isCurrentUser ? { ...item, streak: newStreak } : item
      )
    );

    if (isSupabaseConfigured && supabase) {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (authUser) {
          await supabase
            .from("user_progress")
            .update({
              streak_count: newStreak,
              last_updated_date: new Date().toLocaleDateString()
            })
            .eq("user_id", authUser.id);
        }
      } catch (e) {
        console.error("Failed to sync streak count to Supabase:", e);
      }
    }

    triggerPostHog("streak_incremented", { streak_count: newStreak });
  };

  const generateCustomCurriculum = async (options: { role: string; goal: string; notes?: string; links?: string[] }) => {
    setIsGeneratingCurriculum(true);
    triggerPostHog("curriculum_generation_started", { role: options.role, goal: options.goal });

    try {
      const response = await fetch("/api/generate-curriculum", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(options),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to generate custom syllabus.");
      }

      const data = await response.json();
      if (!data.success || !data.unit) {
        throw new Error("Invalid response from generator API.");
      }

      const generatedUnit: Unit = data.unit;
      
      // Update our dynamic courseContent with the generated custom unit
      const updatedUnits = [...courseContent.units];
      const existingIdx = updatedUnits.findIndex(u => u.id === generatedUnit.id);
      
      if (existingIdx !== -1) {
        updatedUnits[existingIdx] = generatedUnit;
      } else {
        updatedUnits.push(generatedUnit);
      }

      const newContent = { ...courseContent, units: updatedUnits };
      setCourseContent(newContent);
      localStorage.setItem("ai_concepts_curriculum", JSON.stringify(newContent));

      triggerPostHog("curriculum_generation_success", { unitId: generatedUnit.id });
      setIsGeneratingCurriculum(false);
      return generatedUnit.id;
    } catch (e: any) {
      console.error("Failed to generate custom curriculum:", e);
      setIsGeneratingCurriculum(false);
      triggerPostHog("curriculum_generation_failed", { error: e.message });
      throw e;
    }
  };

  const resetCurriculum = () => {
    setCourseContent(defaultCourseContent);
    localStorage.removeItem("ai_concepts_curriculum");
    triggerPostHog("curriculum_reset");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userProgress,
        isLoading,
        isVerifiedPending,
        activeView,
        activeUnitId,
        activeLessonId,
        leaderboard,
        isSupabaseActive: isSupabaseConfigured,
        isPostHogActive: isPostHogConfigured,
        courseContent,
        isGeneratingCurriculum,
        generateCustomCurriculum,
        resetCurriculum,
        signUp,
        signIn,
        googleOAuth,
        signOut,
        resetPassword,
        confirmEmail,
        updateProfileName,
        deleteAccount,
        updateLessonProgress,
        updateQuizProgress,
        setRoute,
        triggerPostHog,
        incrementStreak
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

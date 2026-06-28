import React from "react";
import { useAuth } from "../../contexts/AuthContext";
import { GraduationCap, ArrowRight, CheckCircle2, ChevronRight, Lock, BookOpen, Clock, Zap, Sparkles } from "lucide-react";

export const Dashboard: React.FC = () => {
  const { userProgress, setRoute, activeUnitId, courseContent, resetCurriculum } = useAuth();

  const handleStartLearning = () => {
    setRoute("unit/unit-1/lesson/lesson-1");
  };

  return (
    <div className="flex-grow flex flex-col justify-start px-5 pt-6 pb-24 bg-[#fcf8ff]">
      
      {/* 1. REQUIRED HEADLINE ABOVE THE FOLD */}
      <div className="mb-6">
        <h2 className="headline-md text-primary tracking-tight font-bold">
          AI concepts for PMs — explained through product decisions, not math.
        </h2>
        <p className="body-md text-on-surface-variant text-sm mt-1.5 leading-relaxed">
          Master the technical foundations of LLMs and autonomous systems in 5 minutes a day.
        </p>
      </div>

      {/* 2. FIRST LESSON CARD OF UNIT 1 - PARTIALLY VISIBLE (SCREENSHOT WORTHY) */}
      <div className="w-full bg-white rounded-2xl border-2 border-secondary shadow-[0_4px_25px_rgba(107,56,212,0.1)] p-5 mb-8 relative overflow-hidden group hover:shadow-[0_8px_30px_rgba(107,56,212,0.15)] transition-all duration-300">
        <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-secondary/10 to-transparent rounded-bl-full pointer-events-none"></div>
        
        <div className="flex items-center gap-2 mb-3">
          <span className="bg-secondary text-white font-mono text-[9px] px-2 py-0.5 rounded uppercase font-bold tracking-widest animate-pulse">
            ACTIVE
          </span>
          <span className="text-[10px] font-mono text-outline font-semibold uppercase tracking-wider">
            Unit 1 • 5 Min Read
          </span>
        </div>

        <h3 className="headline-md-mobile text-primary font-bold">
          How LLMs Work: Next-Token Prediction
        </h3>
        
        <p className="text-xs text-on-surface-variant mt-2 leading-relaxed">
          LLMs are basically sophisticated word-guessers. They don't <strong className="text-secondary">"understand"</strong> in the human sense; they predict what token comes next based on deep training weights.
        </p>

        {/* Bento-style Preview Area inside the screenshot-worthy element */}
        <div className="mt-4 p-3 rounded-xl bg-[#f6f2fa] border border-outline-variant/30 flex flex-col gap-2">
          <div className="flex justify-between items-center">
            <span className="text-[9px] font-mono text-outline uppercase tracking-wider font-semibold">
              INPUT SEQUENCE
            </span>
            <span className="text-[9px] font-mono text-emerald-500 font-bold">
              98% CONFIDENCE
            </span>
          </div>
          <div className="text-xs font-semibold text-primary p-2 bg-white rounded border border-slate-100">
            "The capital of France is <span className="text-secondary font-bold underline">Paris</span>"
          </div>
        </div>

        {/* 3. START LEARNING CTA BUTTON */}
        <button
          onClick={handleStartLearning}
          className="w-full mt-4 bg-secondary hover:bg-[#5516be] text-white py-3.5 rounded-xl font-semibold button-text flex items-center justify-center gap-2 shadow-md shadow-secondary/10 active:scale-[0.98] transition-all cursor-pointer"
        >
          Start Learning
          <ArrowRight className="w-4.5 h-4.5" />
        </button>
      </div>

      {/* 2.5 PREMIUM AI CUSTOM PATH BANNER */}
      <div className="w-full bg-gradient-to-r from-secondary/5 to-[#fcf8ff] rounded-2xl border border-secondary/20 p-5 mb-8 relative overflow-hidden flex flex-col gap-3 shadow-[0_4px_20px_rgba(107,56,212,0.03)]">
        <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-secondary/10 rounded-full blur-xl pointer-events-none"></div>
        
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary">
            <Sparkles className="w-5 h-5 fill-secondary/20" />
          </div>
          <div>
            <h4 className="font-display font-bold text-sm text-primary leading-tight">
              AI Custom Syllabus Builder
            </h4>
            <p className="text-[9px] font-mono font-bold text-secondary uppercase tracking-wider mt-0.5">
              POWERED BY GEMINI 3.5-FLASH
            </p>
          </div>
        </div>

        <p className="text-xs text-on-surface-variant leading-relaxed">
          Provide your role, learning goals, link URLs, or local meeting notes. Gemini will synthesize a customized microlearning unit with dedicated interactive lessons and diagnostic quizzes instantly.
        </p>

        <div className="flex gap-2.5 mt-1.5 shrink-0">
          <button
            onClick={() => {
              setRoute("curriculum-generator");
            }}
            className="flex-grow bg-primary text-white py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-primary-hover active:scale-[0.99] transition-all cursor-pointer shadow-sm"
          >
            <Sparkles className="w-4 h-4 fill-current text-white" />
            Synthesize Custom Path
          </button>

          {courseContent.units.some(u => u.id !== "unit-1" && u.id !== "unit-2") && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (confirm("Are you sure you want to delete all custom generated syllabi and restore the standard core curriculum?")) {
                  resetCurriculum();
                }
              }}
              className="px-4 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 rounded-xl font-bold text-xs cursor-pointer transition-all"
            >
              Reset to Core
            </button>
          )}
        </div>
      </div>

      {/* Curriculum list section */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-4">
          <h4 className="label-caps text-on-surface-variant font-bold text-[11px] tracking-widest">
            COMPLETE CURRICULUM
          </h4>
          <span className="text-xs font-semibold text-secondary flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 fill-current text-streak-orange" />
            {userProgress.points} Points Earned
          </span>
        </div>

        <div className="flex flex-col gap-4">
          {courseContent.units.map((unit, index) => {
            const completedCount = unit.lessons.filter(l => 
              userProgress.completedLessons.includes(`${unit.id}-${l.id}`)
            ).length;
            
            const isQuizCompleted = userProgress.completedQuizzes.includes(unit.id);
            const isCompleted = completedCount === unit.lessons.length && isQuizCompleted;
            const isExpanded = activeUnitId === unit.id;
            const isCustom = unit.id !== "unit-1" && unit.id !== "unit-2";

            return (
              <div
                key={unit.id}
                onClick={() => {
                  if (isExpanded) {
                    setRoute("dashboard");
                  } else {
                    setRoute(`unit/${unit.id}`);
                  }
                }}
                className={`w-full bg-white rounded-xl border p-5 shadow-[0px_4px_15px_rgba(49,46,129,0.02)] transition-all duration-300 cursor-pointer flex flex-col gap-3 relative ${
                  isExpanded 
                    ? "border-secondary/40 shadow-[0_4px_25px_rgba(107,56,212,0.08)] ring-1 ring-secondary/10" 
                    : "border-slate-100 hover:border-secondary/20 hover:shadow-[0_4px_20px_rgba(49,46,129,0.06)]"
                }`}
              >
                {/* Complete indicator */}
                {isCompleted && (
                  <div className="absolute top-4 right-4 text-success-green animate-fade-in">
                    <CheckCircle2 className="w-5.5 h-5.5 fill-current text-white animate-bounce" />
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <span className={`label-caps px-2 py-0.5 rounded text-[9px] font-bold ${
                    isCustom 
                      ? "bg-secondary/10 text-secondary border border-secondary/10" 
                      : "bg-slate-100 text-[#474651]"
                  }`}>
                    {isCustom ? "CUSTOM AI PATH" : `UNIT ${index + 1}`}
                  </span>
                  <span className="text-outline text-xs">•</span>
                  <span className="text-xs font-semibold text-on-surface-variant flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-outline" />
                    {unit.timeToRead}
                  </span>
                </div>

                <div>
                  <h3 className="text-[15px] font-bold text-primary tracking-tight font-display flex items-center gap-1.5">
                    {unit.title}
                    {isCustom && <Sparkles className="w-3.5 h-3.5 text-secondary fill-secondary/10 animate-pulse shrink-0" />}
                  </h3>
                  <p className="text-xs text-on-surface-variant mt-1 leading-relaxed line-clamp-2">
                    {unit.summary}
                  </p>
                </div>

                {/* Progress Indicators */}
                <div className="mt-2 pt-2 border-t border-slate-50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-on-surface">
                      {completedCount}/{unit.lessons.length} Lessons
                    </span>
                    <span className="text-slate-200">|</span>
                    <span className="text-[11px] font-semibold text-on-surface">
                      Quiz: {isQuizCompleted ? "Passed" : "Pending"}
                    </span>
                  </div>

                  <span className="text-secondary text-xs font-semibold flex items-center gap-0.5 hover:translate-x-0.5 transition-transform">
                    {isExpanded ? "Collapse" : "Explore"}
                    <ChevronRight className={`w-4 h-4 transition-transform duration-300 ${isExpanded ? "rotate-90 text-secondary" : ""}`} />
                  </span>
                </div>

                {/* EXPANDEABLE LESSON LISTS (Accordion) */}
                {isExpanded && (
                  <div className="mt-3 pt-3 border-t border-slate-100 flex flex-col gap-2.5 animate-fade-in text-left">
                    <p className="text-[9px] font-mono font-bold text-outline uppercase tracking-wider mb-0.5">
                      CURRICULUM LESSONS
                    </p>
                    <div className="flex flex-col gap-2">
                      {unit.lessons.map((lesson, idx) => {
                        const isLessonCompleted = userProgress.completedLessons.includes(`${unit.id}-${lesson.id}`);
                        return (
                          <button
                            key={lesson.id}
                            onClick={(e) => {
                              e.stopPropagation(); // Avoid collapsing the card
                              setRoute(`unit/${unit.id}/lesson/${lesson.id}`);
                            }}
                            className="w-full text-left p-3 rounded-xl border border-slate-100 bg-slate-50/30 hover:border-secondary/30 hover:bg-secondary/5 transition-all duration-200 flex items-center justify-between group cursor-pointer"
                          >
                            <div className="flex items-center gap-3">
                              <span className={`w-5.5 h-5.5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                                isLessonCompleted 
                                  ? "bg-emerald-500 text-white shadow-sm" 
                                  : "bg-white text-slate-500 border border-slate-200"
                              }`}>
                                {isLessonCompleted ? "✓" : idx + 1}
                              </span>
                              <div>
                                <p className="text-xs font-bold text-primary group-hover:text-secondary transition-colors">
                                  {lesson.title}
                                </p>
                                <p className="text-[10px] text-on-surface-variant font-medium mt-0.5">
                                  {lesson.subtitle}
                                </p>
                              </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
                          </button>
                        );
                      })}
                      
                      {/* Diagnostic Quiz button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation(); // Avoid collapsing the card
                          setRoute(`unit/${unit.id}/lesson/quiz`);
                        }}
                        className="w-full text-left p-3 rounded-xl border border-dashed border-slate-200 bg-white hover:border-secondary/30 hover:bg-secondary/5 transition-all duration-200 flex items-center justify-between group cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <span className={`w-5.5 h-5.5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                            isQuizCompleted 
                              ? "bg-streak-orange text-white shadow-sm" 
                              : "bg-amber-50 text-amber-600 border border-amber-100"
                          }`}>
                            {isQuizCompleted ? "★" : "?"}
                          </span>
                          <div>
                            <p className="text-xs font-bold text-primary group-hover:text-secondary transition-colors">
                              Diagnostic Unit Quiz
                            </p>
                            <p className="text-[10px] text-on-surface-variant font-medium mt-0.5">
                              Apply concepts to strategic product decisions
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
export default Dashboard;

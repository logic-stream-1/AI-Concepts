import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { courseContent } from "../../content/ai-concepts";
import { X, Flame, AlertCircle, CheckCircle, Info, Share2, CornerDownRight, Check, ListFilter, Play, RefreshCw, HelpCircle } from "lucide-react";

export const LessonView: React.FC = () => {
  const { 
    activeUnitId, 
    activeLessonId, 
    userProgress, 
    setRoute, 
    updateLessonProgress, 
    updateQuizProgress, 
    triggerPostHog 
  } = useAuth();

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState<boolean>(false);
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [isQuizCorrect, setIsQuizCorrect] = useState<boolean>(false);

  // For next-token predicted token selection
  const [selectedTokenIndex, setSelectedTokenIndex] = useState<number>(0);
  // For prompt-comparison toggle
  const [compareToggle, setCompareToggle] = useState<boolean>(false);
  // For agent-loop interactive step
  const [activeStepIndex, setActiveStepIndex] = useState<number>(1);

  // Find active unit and lesson
  const unit = courseContent.units.find(u => u.id === activeUnitId);
  const lesson = unit?.lessons.find(l => l.id === activeLessonId);

  // Reset local state when active step shifts
  useEffect(() => {
    setSelectedOption(null);
    setShowFeedback(false);
    setQuizSubmitted(false);
    setIsQuizCorrect(false);
    setSelectedTokenIndex(0);
    setCompareToggle(false);
    setActiveStepIndex(1);
  }, [activeLessonId, activeUnitId]);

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

  // Calculate overall unit steps progress (3 lessons + 1 quiz = 4 steps total)
  const totalSteps = 4;
  let currentStepIndex = 1; // 1-based index
  const isQuizView = !lesson;

  if (lesson) {
    const lIndex = unit.lessons.findIndex(l => l.id === lesson.id);
    currentStepIndex = lIndex !== -1 ? lIndex + 1 : 1;
  } else {
    currentStepIndex = 4; // Quiz step
  }

  const progressPercent = Math.min((currentStepIndex / totalSteps) * 100, 100);

  // Handles clicking the main CTA button
  const handleContinue = () => {
    if (lesson) {
      // Complete current lesson
      updateLessonProgress(unit.id, lesson.id);

      // Go to next step
      const currentIdx = unit.lessons.findIndex(l => l.id === lesson.id);
      if (currentIdx < unit.lessons.length - 1) {
        const nextLessonId = unit.lessons[currentIdx + 1].id;
        setRoute(`unit/${unit.id}/lesson/${nextLessonId}`);
      } else {
        // Go to Quiz
        setRoute(`unit/${unit.id}/lesson/quiz`);
        triggerPostHog("quiz_started", { unit: unit.id });
      }
    } else {
      // Quiz Submission verification
      if (!quizSubmitted) {
        if (selectedOption === null) {
          alert("Please select an answer choice to continue!");
          return;
        }

        const isCorrect = selectedOption === unit.quiz.correctOptionIndex;
        setIsQuizCorrect(isCorrect);
        setQuizSubmitted(true);
        setShowFeedback(true);
        updateQuizProgress(unit.id, isCorrect);
      } else {
        // Clicked continue from quiz feedback
        if (isQuizCorrect) {
          // Go to complete screen
          setRoute(`unit/${unit.id}/complete`);
        } else {
          // Reset quiz to let user try again
          setSelectedOption(null);
          setQuizSubmitted(false);
          setShowFeedback(false);
        }
      }
    }
  };

  return (
    <div className="flex-grow flex flex-col justify-between bg-white relative pb-24">
      
      {/* Dynamic top navigation progress shell */}
      <nav className="sticky top-0 z-40 bg-white pt-4 pb-2 px-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <button 
            onClick={() => setRoute("dashboard")}
            aria-label="Close lesson" 
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-50 transition-colors"
          >
            <X className="w-6 h-6 text-on-surface-variant" />
          </button>
          
          <div className="flex items-center gap-1 px-3 py-1 bg-slate-50 border border-slate-100 rounded-full">
            <Flame className="w-4 h-4 text-streak-orange fill-current" />
            <span className="font-sans font-bold text-xs text-on-surface">
              {userProgress.streakCount}
            </span>
          </div>
        </div>

        {/* Progress bar fill */}
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div 
            style={{ width: `${progressPercent}%` }}
            className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-500 ease-out rounded-full shadow-[0_0_8px_rgba(107,56,212,0.3)]"
          ></div>
        </div>
      </nav>

      {/* Main Content Stage */}
      <main className="flex-grow px-5 py-4 flex flex-col justify-start">
        
        {/* Lesson View */}
        {!isQuizView && lesson ? (
          <article className="w-full flex flex-col gap-4">
            {/* Tag block */}
            <div className="flex items-center gap-2">
              <span className="label-caps bg-secondary/10 text-secondary px-2 py-0.5 rounded text-[9px] font-bold">
                {unit.id.toUpperCase().replace("-", " ")}
              </span>
              <span className="text-outline text-xs">•</span>
              <span className="label-caps text-on-surface-variant text-[9px] font-bold">
                LESSON {currentStepIndex} OF 3
              </span>
            </div>

            {/* Title and descriptions */}
            <div>
              <h1 className="headline-md text-primary font-bold tracking-tight">
                {lesson.title}
              </h1>
              <p className="text-sm font-semibold text-secondary/90 mt-1 font-display">
                {lesson.subtitle}
              </p>
            </div>

            {/* Core learning text paragraphs */}
            <div className="text-xs text-[#474651] leading-relaxed flex flex-col gap-3 font-sans">
              {lesson.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            {/* DYNAMIC VISUAL BENTO INTERACTIVE MODULES */}
            <div className="my-4">
              <div className="w-full aspect-square bg-slate-50 rounded-2xl p-4 flex flex-col items-center justify-center overflow-hidden border border-slate-100 relative shadow-inner">
                
                {/* Background atmospheric grid */}
                <div className="absolute inset-0 bg-grid-slate-100 opacity-50 pointer-events-none"></div>

                {/* Visual module type 1: NEXT TOKEN */}
                {lesson.visualInfo.type === "next-token" && (
                  <div className="relative z-10 w-full flex flex-col gap-4">
                    <div className="bg-white p-3.5 rounded-xl shadow-sm border border-slate-200">
                      <p className="label-caps text-[9px] text-outline mb-1.5 font-bold">
                        INPUT SEQUENCE
                      </p>
                      <p className="text-xs text-primary font-bold italic leading-snug">
                        "{lesson.visualInfo.inputSequence}"
                      </p>
                    </div>

                    <div className="flex justify-center animate-bounce py-1">
                      <span className="text-secondary font-mono text-[10px] font-bold bg-secondary/5 px-2.5 py-1 rounded-full border border-secondary/20 flex items-center gap-1 shadow-sm">
                        <CornerDownRight className="w-3.5 h-3.5 text-secondary" />
                        Autoregressive Weight Inferences
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3.5">
                      {lesson.visualInfo.predictedTokens?.map((item, index) => {
                        const isSelected = selectedTokenIndex === index;
                        return (
                          <button
                            key={index}
                            onClick={() => {
                              setSelectedTokenIndex(index);
                              triggerPostHog("token_clicked", { token: item.token });
                            }}
                            className={`p-3 rounded-xl flex flex-col items-center justify-center transition-all duration-300 border cursor-pointer ${
                              isSelected
                                ? "bg-secondary text-white border-secondary shadow-lg scale-102"
                                : "bg-white text-on-surface-variant border-slate-200 opacity-70 hover:opacity-100"
                            }`}
                          >
                            <span className="label-caps text-[8px] tracking-widest opacity-80 mb-0.5">
                              {item.probability}
                            </span>
                            <span className="font-display font-bold text-sm">
                              {item.token}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Visual module type 2: PROMPT COMPARISON */}
                {lesson.visualInfo.type === "prompt-comparison" && (
                  <div className="relative z-10 w-full flex flex-col gap-3">
                    <div className="flex justify-between items-center mb-1">
                      <span className="label-caps text-[9px] text-outline font-bold">
                        PROMPT STACK ENGINE
                      </span>
                      <button
                        onClick={() => {
                          setCompareToggle(!compareToggle);
                          triggerPostHog("compare_toggled", { toggle: !compareToggle });
                        }}
                        className="text-[10px] font-sans font-bold bg-secondary/10 text-secondary px-2 py-1 rounded hover:bg-secondary/20 transition-all flex items-center gap-1"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Toggle Mode
                      </button>
                    </div>

                    <div className="space-y-3.5">
                      {/* Before Prompt */}
                      <div className={`p-3.5 rounded-xl border transition-all duration-300 bg-white ${
                        !compareToggle ? "border-amber-400 shadow-md ring-2 ring-amber-400/15" : "border-slate-200 opacity-50"
                      }`}>
                        <div className="flex items-center gap-1.5 mb-2">
                          <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                          <span className="label-caps text-[8px] font-bold text-amber-500">
                            {!compareToggle ? "ACTIVE TARGET: ZERO-SHOT" : "SUB-OPTIMAL DESIGN"}
                          </span>
                        </div>
                        <pre className="text-[10px] font-mono text-slate-700 whitespace-pre-wrap leading-tight">
                          {lesson.visualInfo.beforePrompt}
                        </pre>
                      </div>

                      {/* After Prompt */}
                      <div className={`p-3.5 rounded-xl border transition-all duration-300 bg-white ${
                        compareToggle ? "border-emerald-400 shadow-md ring-2 ring-emerald-400/15" : "border-slate-200 opacity-50"
                      }`}>
                        <div className="flex items-center gap-1.5 mb-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                          <span className="label-caps text-[8px] font-bold text-emerald-500">
                            {compareToggle ? "ACTIVE TARGET: FEW-SHOT ANCHOR" : "OPTIMIZED PATTERN"}
                          </span>
                        </div>
                        <pre className="text-[10px] font-mono text-slate-700 whitespace-pre-wrap leading-tight">
                          {lesson.visualInfo.afterPrompt}
                        </pre>
                      </div>
                    </div>
                  </div>
                )}

                {/* Visual module type 3: DECISION MATRIX */}
                {lesson.visualInfo.type === "decision-matrix" && (
                  <div className="relative z-10 w-full flex flex-col gap-3">
                    <div className="flex justify-between items-center mb-1">
                      <span className="label-caps text-[9px] text-outline font-bold">
                        ARCHITECTURAL TRADEOFF MATRIX
                      </span>
                      <Info className="w-4 h-4 text-secondary/70" />
                    </div>

                    <div className="flex flex-col gap-3">
                      {/* Default matrix rendering */}
                      <div className="bg-white p-4 rounded-xl border border-secondary/30 shadow-md ring-4 ring-secondary/5">
                        <div className="flex justify-between items-start border-b border-slate-100 pb-2 mb-2">
                          <span className="font-display font-bold text-base text-primary">
                            {lesson.visualInfo.matrixData?.[0]?.title}
                          </span>
                          <span className="bg-secondary/10 text-secondary text-[9px] font-bold px-2 py-0.5 rounded uppercase">
                            RECOMMENDED
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-x-2 gap-y-3.5 text-[10px]">
                          <div>
                            <p className="text-outline uppercase font-mono text-[8px]">PRIMARY CRITERIA</p>
                            <p className="text-slate-800 font-semibold">{lesson.visualInfo.matrixData?.[0]?.criteria}</p>
                          </div>
                          <div>
                            <p className="text-outline uppercase font-mono text-[8px]">IDEAL USE CASE</p>
                            <p className="text-slate-800 font-semibold">{lesson.visualInfo.matrixData?.[0]?.bestFor}</p>
                          </div>
                          <div className="col-span-2 pt-1 border-t border-slate-50">
                            <p className="text-outline uppercase font-mono text-[8px]">BUDGET & IMPLEMENTATION COST</p>
                            <p className="text-secondary font-bold font-mono">{lesson.visualInfo.matrixData?.[0]?.cost}</p>
                          </div>
                        </div>
                      </div>

                      {/* Helper hint */}
                      <div className="bg-secondary/5 text-secondary p-3 rounded-lg border border-secondary/10 text-[10px] leading-relaxed flex gap-2">
                        <Info className="w-4 h-4 shrink-0" />
                        <span>Compare static training weight costs vs dynamic RAG query cost limits.</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Visual module type 4: AGENT LOOP */}
                {lesson.visualInfo.type === "agent-loop" && (
                  <div className="relative z-10 w-full flex flex-col gap-3">
                    <div className="flex justify-between items-center mb-1">
                      <span className="label-caps text-[9px] text-outline font-bold">
                        AUTONOMOUS REASONING LOOP
                      </span>
                      <span className="text-[10px] font-mono text-emerald-500 font-bold bg-emerald-50 px-2 rounded">
                        Simulating Live
                      </span>
                    </div>

                    <div className="flex flex-col gap-2.5">
                      {lesson.visualInfo.agentSteps?.map((stepItem, index) => {
                        const isActive = activeStepIndex === index;
                        return (
                          <button
                            key={index}
                            onClick={() => {
                              setActiveStepIndex(index);
                              triggerPostHog("step_clicked", { step: stepItem.step });
                            }}
                            className={`p-3 rounded-xl border text-left transition-all duration-300 bg-white cursor-pointer ${
                              isActive
                                ? "border-secondary shadow-md ring-4 ring-secondary/5"
                                : "border-slate-100 opacity-60"
                            }`}
                          >
                            <div className="flex justify-between items-center mb-1">
                              <span className="font-display font-bold text-xs text-primary">
                                Step {index + 1}: {stepItem.step}
                              </span>
                              <span className={`text-[8px] font-mono font-bold uppercase px-1.5 py-0.5 rounded ${
                                stepItem.status === "completed"
                                  ? "bg-emerald-50 text-emerald-600"
                                  : stepItem.status === "active"
                                  ? "bg-secondary/10 text-secondary animate-pulse"
                                  : "bg-slate-100 text-slate-400"
                              }`}>
                                {stepItem.status}
                              </span>
                            </div>
                            <p className="text-[10px] text-on-surface-variant leading-snug">
                              {stepItem.desc}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Visual module type 5: EVAL BRIEF */}
                {lesson.visualInfo.type === "eval-brief" && (
                  <div className="relative z-10 w-full flex flex-col gap-3">
                    <div className="flex justify-between items-center mb-1">
                      <span className="label-caps text-[9px] text-outline font-bold">
                        TESTABLE ACCEPTANCE METRICS
                      </span>
                      <ListFilter className="w-4 h-4 text-[#474651]" />
                    </div>

                    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                      <table className="w-full text-left text-[10px] border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-100">
                            <th className="p-2.5 font-semibold text-primary font-mono text-[8px] uppercase">PRODUCT REQUIREMENT</th>
                            <th className="p-2.5 font-semibold text-primary font-mono text-[8px] uppercase text-right">TEST CASE RESULTS</th>
                          </tr>
                        </thead>
                        <tbody>
                          {lesson.visualInfo.evalCriteria?.map((item, index) => (
                            <tr key={index} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                              <td className="p-2.5 font-medium text-slate-800">
                                {item.requirement}
                                <p className="text-[8px] text-outline mt-0.5 font-normal">{item.testCase}</p>
                              </td>
                              <td className="p-2.5 font-bold text-right text-secondary font-mono">
                                {item.result}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="bg-slate-100 p-2.5 rounded-lg border border-slate-200 text-[9px] leading-relaxed text-outline">
                      Evaluated automatically using statistical test sets rather than individual manual verification clicks.
                    </div>
                  </div>
                )}

              </div>
            </div>

            {/* Card Footer info segment */}
            <div className="mt-2 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-outline font-semibold font-mono">
              <div className="flex items-center gap-1.5">
                <Info className="w-4 h-4 shrink-0 text-slate-400" />
                <span className="uppercase tracking-wider">{lesson.visualInfo.type.toUpperCase()} MODEL</span>
              </div>
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(`I'm learning "${lesson.title}" on the AI Concepts app!`);
                  alert("Link copied to clipboard!");
                  triggerPostHog("share_triggered", { method: "clipboard" });
                }}
                className="hover:text-secondary transition-colors"
              >
                <Share2 className="w-4.5 h-4.5" />
              </button>
            </div>
          </article>
        ) : (
          /* Quiz View */
          <div className="w-full flex flex-col gap-5 animate-fade-in">
            {/* Tag block */}
            <div className="flex items-center gap-2">
              <span className="label-caps bg-secondary/10 text-secondary px-2 py-0.5 rounded text-[9px] font-bold animate-pulse">
                DIAGNOSTIC TEST
              </span>
              <span className="text-outline text-xs">•</span>
              <span className="label-caps text-on-surface-variant text-[9px] font-bold">
                UNIT QUIZ
              </span>
            </div>

            {/* Question title */}
            <div>
              <h2 className="text-[17px] font-bold text-primary tracking-tight font-display leading-snug">
                {unit.quiz.question}
              </h2>
            </div>

            {/* Multiple choice options */}
            <div className="flex flex-col gap-3.5 mt-2">
              {unit.quiz.options.map((option, index) => {
                const isSelected = selectedOption === index;
                const isCorrectIndex = index === unit.quiz.correctOptionIndex;
                
                let optionStyle = "border-slate-200 bg-white hover:bg-slate-50 hover:border-secondary/20";
                
                if (isSelected) {
                  optionStyle = "border-secondary bg-secondary/5 ring-2 ring-secondary/15";
                }

                if (quizSubmitted) {
                  if (isCorrectIndex) {
                    optionStyle = "border-success-green bg-emerald-50 ring-2 ring-emerald-500/15";
                  } else if (isSelected) {
                    optionStyle = "border-error-red bg-rose-50 ring-2 ring-rose-500/15";
                  } else {
                    optionStyle = "border-slate-100 opacity-50 bg-white";
                  }
                }

                return (
                  <button
                    key={index}
                    disabled={quizSubmitted}
                    onClick={() => {
                      setSelectedOption(index);
                    }}
                    className={`p-4 rounded-xl border text-left text-xs font-medium font-sans leading-relaxed transition-all duration-200 flex gap-3 cursor-pointer ${optionStyle}`}
                  >
                    <span className="font-mono text-[10px] uppercase font-bold text-outline shrink-0 mt-0.5">
                      {String.fromCharCode(65 + index)}.
                    </span>
                    <span>{option}</span>
                  </button>
                );
              })}
            </div>

            {/* Quiz Feedback Card */}
            {showFeedback && (
              <div className={`p-4 rounded-xl border mt-2 animate-fade-in ${
                isQuizCorrect 
                  ? "bg-emerald-50/50 border-emerald-100 text-slate-800"
                  : "bg-rose-50/50 border-rose-100 text-slate-800"
              }`}>
                <div className="flex items-center gap-2 mb-1.5">
                  {isQuizCorrect ? (
                    <CheckCircle className="w-5.5 h-5.5 text-success-green shrink-0" />
                  ) : (
                    <AlertCircle className="w-5.5 h-5.5 text-error-red shrink-0" />
                  )}
                  <span className={`font-bold text-sm ${isQuizCorrect ? "text-success-green" : "text-error-red"}`}>
                    {isQuizCorrect ? "Excellent! Answer Correct" : "Incorrect, Try Again!"}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed mt-1 font-sans">
                  {unit.quiz.explanation}
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Fixed Bottom Action Bar */}
      <footer className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-white border-t border-slate-100 p-5 z-40">
        <button
          onClick={handleContinue}
          className="w-full bg-secondary hover:bg-secondary-container text-white py-4 rounded-xl font-semibold button-text shadow-lg shadow-secondary/15 transition-all active:scale-[0.98] duration-200 cursor-pointer flex justify-center items-center gap-1"
        >
          {isQuizView && !quizSubmitted ? "Submit Answer" : "Continue"}
        </button>
      </footer>
    </div>
  );
};
export default LessonView;

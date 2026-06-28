import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { Sparkles, ArrowRight, User, Target, FileText, Link, ChevronLeft, RefreshCw, CheckCircle2, GraduationCap } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const PRESET_ROLES = [
  { id: "PM", name: "Product Manager", desc: "Scale features, manage budgets, write specifications, and run evaluation tests.", icon: "💼" },
  { id: "Engineer", name: "Software Engineer", desc: "Integrate LLM APIs, chain prompts, build agents, and optimize latency.", icon: "💻" },
  { id: "Designer", name: "UX Designer", desc: "Craft conversational layouts, map multi-step agent actions, and manage latency feedback.", icon: "🎨" },
  { id: "Founder", name: "Startup Founder", desc: "Validate AI product ideas, analyze unit economics, and compare custom vs standard models.", icon: "🚀" },
  { id: "Marketer", name: "Marketing Specialist", desc: "Automate dynamic copy generation, design voice personas, and maintain brand style.", icon: "📣" }
];

const PRESET_GOALS = [
  { id: "Launch", name: "Launch an AI-powered feature", desc: "Learn how to build, refine, evaluate, and safely ship custom LLM features." },
  { id: "Agents", name: "Build autonomous agents", desc: "Learn loop structures, function calling, tool access, and task planning." },
  { id: "Cost", name: "Optimize cost, pricing & latency", desc: "Understand cost per token, caching, token usage, and small vs large models." },
  { id: "General", name: "Technical upskilling from zero", desc: "Get solid, math-free grounding in neural networks, embeddings, and prompting." }
];

const LOADING_STEPS = [
  "Analyzing your specialized role parameters...",
  "Synthesizing customized goal requirements...",
  "Ingesting link URLs and local documentation context...",
  "Generating technically rigorous microlearning lessons...",
  "Constructing scenario-based interactive decision matrices...",
  "Formatting diagnostic multiple-choice quiz scenarios..."
];

export const CurriculumGenerator: React.FC = () => {
  const { generateCustomCurriculum, isGeneratingCurriculum, setRoute, triggerPostHog } = useAuth();

  const [step, setStep] = useState<number>(1); // 1: Role, 2: Goal, 3: Context Inputs, 4: Success
  const [selectedRole, setSelectedRole] = useState<string>("PM");
  const [selectedGoal, setSelectedGoal] = useState<string>("Launch");
  const [notes, setNotes] = useState<string>("");
  const [links, setLinks] = useState<string[]>([]);
  const [newLink, setNewLink] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [generatedUnitId, setGeneratedUnitId] = useState<string | null>(null);
  const [loadingStepIndex, setLoadingStepIndex] = useState<number>(0);

  // Cycling through loading copy
  useEffect(() => {
    let interval: any;
    if (isGeneratingCurriculum) {
      interval = setInterval(() => {
        setLoadingStepIndex((prev) => (prev + 1) % LOADING_STEPS.length);
      }, 3000);
    } else {
      setLoadingStepIndex(0);
    }
    return () => clearInterval(interval);
  }, [isGeneratingCurriculum]);

  const handleAddLink = () => {
    if (newLink.trim()) {
      setLinks([...links, newLink.trim()]);
      setNewLink("");
    }
  };

  const handleRemoveLink = (indexToRemove: number) => {
    setLinks(links.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = async () => {
    setErrorMsg(null);
    try {
      const roleText = PRESET_ROLES.find(r => r.id === selectedRole)?.name || selectedRole;
      const goalText = PRESET_GOALS.find(g => g.id === selectedGoal)?.name || selectedGoal;

      const unitId = await generateCustomCurriculum({
        role: roleText,
        goal: goalText,
        notes: notes.trim() || undefined,
        links: links.length > 0 ? links : undefined
      });

      setGeneratedUnitId(unitId);
      setStep(4);
    } catch (e: any) {
      setErrorMsg(e.message || "Something went wrong during generation. Please try again.");
    }
  };

  const handleStartCustomUnit = () => {
    if (generatedUnitId) {
      triggerPostHog("custom_curriculum_started", { unitId: generatedUnitId });
      setRoute(`unit/${generatedUnitId}`);
    } else {
      setRoute("dashboard");
    }
  };

  return (
    <div className="flex-grow flex flex-col justify-start px-5 pt-6 pb-24 bg-[#fcf8ff]">
      
      {/* Header back button */}
      {step < 4 && !isGeneratingCurriculum && (
        <button 
          onClick={() => {
            if (step > 1) {
              setStep(step - 1);
            } else {
              setRoute("dashboard");
            }
          }}
          className="flex items-center gap-1.5 text-xs text-outline font-semibold mb-4 hover:text-primary transition-colors cursor-pointer w-fit"
        >
          <ChevronLeft className="w-4.5 h-4.5" />
          Back
        </button>
      )}

      {/* Main Form Screens */}
      <AnimatePresence mode="wait">
        {isGeneratingCurriculum ? (
          /* Loading State screen */
          <motion.div 
            key="loading"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex-grow flex flex-col items-center justify-center p-6 text-center animate-fade-in"
          >
            <div className="relative w-20 h-20 mb-6 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-4 border-secondary/10 border-t-secondary animate-spin"></div>
              <Sparkles className="w-8 h-8 text-secondary animate-pulse" />
            </div>

            <h3 className="text-lg font-display font-bold text-primary mb-2">
              Gemini is crafting your course
            </h3>
            
            <p className="text-xs text-secondary font-mono tracking-wider uppercase font-bold animate-pulse px-4 h-8 flex items-center justify-center">
              {LOADING_STEPS[loadingStepIndex]}
            </p>

            <div className="max-w-[280px] text-[10px] text-outline leading-relaxed mt-6 bg-white p-3 rounded-xl border border-slate-100">
              Your curriculum will include 3 microlearning interactive lessons and a scenario diagnostic quiz, completely anchored to your daily context.
            </div>
          </motion.div>
        ) : step === 1 ? (
          /* Step 1: Role selection */
          <motion.div
            key="step-1"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="flex flex-col gap-4"
          >
            <div>
              <span className="text-[10px] font-mono text-secondary font-bold uppercase tracking-widest bg-secondary/10 px-2 py-0.5 rounded">
                STEP 1 OF 3
              </span>
              <h2 className="headline-md text-primary mt-2 font-bold tracking-tight">
                Select your functional role
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed mt-1">
                Gemini will write all concepts and scenarios utilizing language, analogies, and tools that match your specific domain.
              </p>
            </div>

            <div className="flex flex-col gap-3.5 mt-2">
              {PRESET_ROLES.map((roleItem) => {
                const isSelected = selectedRole === roleItem.id;
                return (
                  <button
                    key={roleItem.id}
                    onClick={() => {
                      setSelectedRole(roleItem.id);
                      triggerPostHog("role_selected", { role: roleItem.id });
                    }}
                    className={`p-4 rounded-2xl border text-left flex gap-3.5 items-start transition-all cursor-pointer ${
                      isSelected 
                        ? "border-secondary bg-secondary/5 ring-2 ring-secondary/10 shadow-sm"
                        : "border-slate-100 bg-white hover:bg-slate-50 hover:border-slate-200"
                    }`}
                  >
                    <span className="text-2xl mt-0.5 select-none">{roleItem.icon}</span>
                    <div className="flex-grow">
                      <h4 className="font-display font-bold text-sm text-primary leading-tight flex items-center gap-1.5">
                        {roleItem.name}
                        {isSelected && <span className="w-1.5 h-1.5 bg-secondary rounded-full animate-pulse"></span>}
                      </h4>
                      <p className="text-[11px] text-on-surface-variant mt-1 leading-snug">
                        {roleItem.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setStep(2)}
              className="mt-4 bg-primary text-white py-3.5 px-6 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-md hover:bg-primary-hover hover:scale-[1.01] transition-all cursor-pointer w-full text-center"
            >
              Continue to Goals
              <ArrowRight className="w-4.5 h-4.5" />
            </button>
          </motion.div>
        ) : step === 2 ? (
          /* Step 2: Goal selection */
          <motion.div
            key="step-2"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="flex flex-col gap-4"
          >
            <div>
              <span className="text-[10px] font-mono text-secondary font-bold uppercase tracking-widest bg-secondary/10 px-2 py-0.5 rounded">
                STEP 2 OF 3
              </span>
              <h2 className="headline-md text-primary mt-2 font-bold tracking-tight">
                Define your learning goal
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed mt-1">
                Choose the direct business outcome you want to achieve. Gemini will tailor the syllabus objectives around this.
              </p>
            </div>

            <div className="flex flex-col gap-3.5 mt-2">
              {PRESET_GOALS.map((goalItem) => {
                const isSelected = selectedGoal === goalItem.id;
                return (
                  <button
                    key={goalItem.id}
                    onClick={() => {
                      setSelectedGoal(goalItem.id);
                      triggerPostHog("goal_selected", { goal: goalItem.id });
                    }}
                    className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                      isSelected 
                        ? "border-secondary bg-secondary/5 ring-2 ring-secondary/10 shadow-sm"
                        : "border-slate-100 bg-white hover:bg-slate-50 hover:border-slate-200"
                    }`}
                  >
                    <div className="flex-grow">
                      <h4 className="font-display font-bold text-sm text-primary leading-tight flex items-center gap-1.5">
                        {goalItem.name}
                        {isSelected && <span className="w-1.5 h-1.5 bg-secondary rounded-full animate-pulse"></span>}
                      </h4>
                      <p className="text-[11px] text-on-surface-variant mt-1 leading-snug">
                        {goalItem.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setStep(1)}
                className="w-1/3 bg-slate-100 text-slate-700 py-3.5 px-4 rounded-2xl font-bold text-sm hover:bg-slate-200 transition-all cursor-pointer"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="flex-grow bg-primary text-white py-3.5 px-6 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-md hover:bg-primary-hover hover:scale-[1.01] transition-all cursor-pointer"
              >
                Next: Custom Notes
                <ArrowRight className="w-4.5 h-4.5" />
              </button>
            </div>
          </motion.div>
        ) : step === 3 ? (
          /* Step 3: Notes & URL Grounding */
          <motion.div
            key="step-3"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="flex flex-col gap-5"
          >
            <div>
              <span className="text-[10px] font-mono text-secondary font-bold uppercase tracking-widest bg-secondary/10 px-2 py-0.5 rounded">
                STEP 3 OF 3
              </span>
              <h2 className="headline-md text-primary mt-2 font-bold tracking-tight">
                Ground your curriculum
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed mt-1">
                Optional: Supply context from links, wiki articles, or meeting notes. Gemini will extract terms and technical parameters to align with your active work.
              </p>
            </div>

            {/* Error banner */}
            {errorMsg && (
              <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-xs leading-relaxed font-semibold">
                ⚠️ {errorMsg}
              </div>
            )}

            {/* Ingestion Notes Box */}
            <div className="flex flex-col gap-1.5 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
              <label className="text-xs font-bold text-primary flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-outline" />
                Personal Notes, Wiki text, or Memos
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="E.g., We are building an internal QA ticketing system using Gemini models. We need to maintain low cost and keep hallucinations minimal..."
                className="w-full h-24 border border-slate-200 rounded-xl p-3 text-xs focus:border-secondary focus:ring-4 focus:ring-secondary/5 outline-none resize-none placeholder-slate-400"
              />
            </div>

            {/* Ingestion Links list */}
            <div className="flex flex-col gap-2.5 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
              <label className="text-xs font-bold text-primary flex items-center gap-1.5">
                <Link className="w-4 h-4 text-outline" />
                Reference Web Links or Documentation URLs
              </label>
              
              <div className="flex gap-2">
                <input
                  type="url"
                  value={newLink}
                  onChange={(e) => setNewLink(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddLink(); } }}
                  placeholder="https://example.com/api-docs"
                  className="flex-grow border border-slate-200 rounded-xl px-3 py-2 text-xs focus:border-secondary focus:ring-4 focus:ring-secondary/5 outline-none placeholder-slate-400"
                />
                <button
                  type="button"
                  onClick={handleAddLink}
                  className="bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl px-4 text-xs font-bold text-primary cursor-pointer transition-colors"
                >
                  Add
                </button>
              </div>

              {links.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2 max-h-24 overflow-y-auto">
                  {links.map((lnk, idx) => (
                    <div key={idx} className="flex items-center gap-1 bg-secondary/5 text-secondary text-[10px] font-semibold px-2.5 py-1 rounded-lg border border-secondary/10">
                      <span className="truncate max-w-[200px]">{lnk}</span>
                      <button 
                        type="button" 
                        onClick={() => handleRemoveLink(idx)}
                        className="text-secondary/60 hover:text-secondary text-xs ml-1 focus:outline-none"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-2">
              <button
                onClick={() => setStep(2)}
                className="w-1/3 bg-slate-100 text-slate-700 py-3.5 px-4 rounded-2xl font-bold text-sm hover:bg-slate-200 transition-all cursor-pointer"
              >
                Back
              </button>
              <button
                onClick={handleSubmit}
                className="flex-grow bg-primary text-white py-3.5 px-6 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-md hover:bg-primary-hover hover:scale-[1.01] transition-all cursor-pointer"
              >
                Generate Dynamic Path
                <Sparkles className="w-4.5 h-4.5 fill-current text-white animate-pulse" />
              </button>
            </div>
          </motion.div>
        ) : (
          /* Step 4: Success View */
          <motion.div
            key="step-4"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-grow flex flex-col justify-center text-center p-4 animate-fade-in"
          >
            <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-5 border-2 border-emerald-400/20 shadow-md">
              <CheckCircle2 className="w-8 h-8 fill-emerald-100" />
            </div>

            <h2 className="headline-md text-primary font-bold tracking-tight">
              Your Syllabus is Synthesized!
            </h2>
            <p className="text-xs text-on-surface-variant leading-relaxed mt-1.5 px-4">
              We've created a custom, bite-sized curriculum specifically adapted for your functional goals and notes.
            </p>

            <div className="mt-6 bg-white p-5 rounded-2xl border border-slate-100 text-left shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-secondary/5 to-transparent rounded-bl-full pointer-events-none"></div>
              
              <span className="text-[9px] font-mono font-bold tracking-widest text-secondary bg-secondary/10 px-2.5 py-0.5 rounded uppercase">
                DYNAMIC UNIT SYLLABUS
              </span>
              
              <h4 className="font-display font-bold text-sm text-primary mt-2 flex items-center gap-1.5">
                <GraduationCap className="w-4.5 h-4.5 text-secondary shrink-0" />
                Custom Learning Path
              </h4>
              <p className="text-[11px] text-slate-500 leading-relaxed mt-1 italic">
                Aligned to {PRESET_ROLES.find(r => r.id === selectedRole)?.name} • {PRESET_GOALS.find(g => g.id === selectedGoal)?.name}
              </p>
              
              <div className="border-t border-slate-100 my-3 pt-3 flex flex-col gap-2">
                <div className="flex gap-2 items-start">
                  <span className="text-[10px] bg-secondary/5 border border-secondary/10 text-secondary w-5 h-5 rounded-md flex items-center justify-center font-bold font-mono shrink-0">1</span>
                  <p className="text-[11px] text-primary leading-normal font-semibold">3 Custom-tailored interactive lessons</p>
                </div>
                <div className="flex gap-2 items-start">
                  <span className="text-[10px] bg-secondary/5 border border-secondary/10 text-secondary w-5 h-5 rounded-md flex items-center justify-center font-bold font-mono shrink-0">2</span>
                  <p className="text-[11px] text-primary leading-normal font-semibold">Interactive custom visualizers</p>
                </div>
                <div className="flex gap-2 items-start">
                  <span className="text-[10px] bg-secondary/5 border border-secondary/10 text-secondary w-5 h-5 rounded-md flex items-center justify-center font-bold font-mono shrink-0">3</span>
                  <p className="text-[11px] text-primary leading-normal font-semibold">Scenario-based diagnostic unit quiz</p>
                </div>
              </div>
            </div>

            <button
              onClick={handleStartCustomUnit}
              className="mt-6 bg-primary text-white py-4 px-6 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-md hover:bg-primary-hover hover:scale-[1.01] transition-all cursor-pointer w-full text-center"
            >
              Start Custom Unit
              <ArrowRight className="w-4.5 h-4.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { Search, ChevronDown, ChevronUp, BookOpen, Layers, Target, Compass, Zap } from "lucide-react";

interface GlossaryTerm {
  term: string;
  unit: string;
  category: string;
  whatItMeans: string;
  pmDecisionLens: string;
}

const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: "Next-Token Prediction",
    unit: "Unit 1 — What LLMs Actually Do",
    category: "LLM Mechanics",
    whatItMeans: "The probabilistic sequence generation mechanism where LLMs run text inputs against pre-trained weight parameters to predict and select the most mathematically appropriate succeeding word or syallable (token) recursively.",
    pmDecisionLens: "Always design application inputs and templates keeping in mind that LLMs generate outputs segment by segment. Optimize instructions for the beginning of generation to anchor the entire token cascade correctly."
  },
  {
    term: "Hallucination",
    unit: "Unit 1 — What LLMs Actually Do",
    category: "Generative Probability",
    whatItMeans: "Confident output generation of factually incorrect statements due to a model optimizing for grammatical and plausible text patterns rather than querying verified real-time datasets.",
    pmDecisionLens: "Never rely on raw model weights to query low-volume or proprietary facts. Address this by integrating RAG pipelines or applying hard constraint prompt guardrails like: 'If the answer is unknown, output exactly [I do not know].'"
  },
  {
    term: "Zero-Shot Prompting",
    unit: "Unit 2 — Prompting Basics",
    category: "Prompt Engineering",
    whatItMeans: "Triggering a model task directly without including any contextual examples or sample input-output mappings in the prompt context.",
    pmDecisionLens: "Ideal for fast prototyping or generic language modifications (summarizing, rephrasing). Avoid in production systems requiring strict formatting compliance."
  },
  {
    term: "Few-Shot Prompting",
    unit: "Unit 2 — Prompting Basics",
    category: "Output Anchoring",
    whatItMeans: "Embedding 2 to 5 carefully curated input-output example patterns directly within the system instructions to align style, syntax, and format.",
    pmDecisionLens: "This is the single highest-leverage, lowest-cost strategy a PM can direct to enforce JSON formatting or specific output compliance in a software integration."
  },
  {
    term: "System Prompts",
    unit: "Unit 2 — Prompting Basics",
    category: "AI Security & Controls",
    whatItMeans: "Static instructions sent at the API level that define the behavior, limits, tone, and sandbox parameters for the entire generation session.",
    pmDecisionLens: "Always place core product rules and safety limits in System Instructions. Keep user inputs separate in User Prompts to prevent prompt injection and behavior overrides."
  },
  {
    term: "RAG (Retrieval-Augmented Generation)",
    unit: "Unit 3 — RAG vs Fine-Tuning",
    category: "Dynamic Architectures",
    whatItMeans: "The pattern of querying an external database or search index first, grabbing reference documents, and pasting them directly as context into the prompt before triggering generation.",
    pmDecisionLens: "Mandatory choice for applications requiring dynamic, hourly or weekly data freshness, or containing proprietary non-public database context. Simplifies citation tracking."
  },
  {
    term: "Fine-Tuning",
    unit: "Unit 3 — RAG vs Fine-Tuning",
    category: "Compute Optimization",
    whatItMeans: "Retraining pre-trained baseline model weights on specialized custom dataset clusters to adjust format style, output structure, or obscure specialized vocabulary.",
    pmDecisionLens: "Never use fine-tuning to 'teach facts' to your model. It is slow and static. Use fine-tuning to change execution styles, optimize latency, or teach obscure niche syntaxes."
  },
  {
    term: "Autonomous Agents",
    unit: "Unit 4 — Agentic Systems",
    category: "Autonomy & Planning",
    whatItMeans: "Multi-step software loops where LLMs are granted tool access (APIs) and run reasoning-observation-action plans autonomously to fulfill broad objectives.",
    pmDecisionLens: "Audit agent scopes meticulously. Never give write-access tools to an agent without a hard coded 'Human-in-the-Loop' confirmation gateway, and bound the maximum loop cycles to cap cloud costs."
  },
  {
    term: "AI Evals (Evaluations)",
    unit: "Unit 5 — Evals and Hallucination",
    category: "AI QA & Standards",
    whatItMeans: "Running structured, gold-standard test datasets against prompts programmatically, using automated graders to verify pass/fail accuracy thresholds.",
    pmDecisionLens: "Traditional manual QA clicks fail on non-deterministic AI features. Mandate that engineering teams compile statistical evaluation metrics on gold-standard sets before shipping prompt updates."
  }
];

export const SearchView: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const { triggerPostHog } = useAuth();

  const handleToggleExpand = (index: number, term: string) => {
    if (expandedIndex === index) {
      setExpandedIndex(null);
    } else {
      setExpandedIndex(index);
      triggerPostHog("glossary_opened", { term });
    }
  };

  const filteredTerms = GLOSSARY_TERMS.filter(item =>
    item.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.whatItMeans.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-grow flex flex-col justify-start px-5 pt-6 pb-24 bg-[#fcf8ff]">
      
      {/* Title */}
      <div className="mb-5">
        <h1 className="headline-md-mobile text-primary font-bold">PM Glossary</h1>
        <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
          Search and review critical LLM engineering terms translated through a strategic product decision framework.
        </p>
      </div>

      {/* Input box */}
      <div className="relative mb-6">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
          <Search className="w-5 h-5 stroke-[2.2px]" />
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search e.g. RAG, Evals, Agents..."
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-outline-variant bg-white text-sm font-sans focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary transition-all"
        />
      </div>

      {/* Filtering List */}
      <div className="flex flex-col gap-3.5">
        {filteredTerms.length > 0 ? (
          filteredTerms.map((item, index) => {
            const isExpanded = expandedIndex === index;
            return (
              <div
                key={index}
                className="bg-white rounded-xl border border-slate-100 shadow-[0_2px_10px_rgba(49,46,129,0.01)] overflow-hidden transition-all duration-200"
              >
                {/* Accordion header */}
                <button
                  onClick={() => handleToggleExpand(index, item.term)}
                  className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <div className="flex flex-col">
                    <span className="text-[14px] font-bold text-primary font-display">
                      {item.term}
                    </span>
                    <span className="text-[9px] font-mono font-bold text-secondary uppercase mt-0.5 tracking-wider">
                      {item.category}
                    </span>
                  </div>
                  
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-outline" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-outline" />
                  )}
                </button>

                {/* Expanded state contents */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-1 border-t border-slate-50 flex flex-col gap-3 text-xs leading-relaxed animate-fade-in font-sans">
                    
                    {/* What it means block */}
                    <div>
                      <span className="inline-flex items-center gap-1 label-caps text-[8px] font-bold text-[#474651] mb-1">
                        <BookOpen className="w-3 h-3 text-slate-400" />
                        TECHNICAL DEFINITION
                      </span>
                      <p className="text-on-surface-variant font-medium">
                        {item.whatItMeans}
                      </p>
                    </div>

                    {/* PM Decision Lens (Primary value) */}
                    <div className="p-3 bg-secondary/5 rounded-xl border border-secondary/10">
                      <div className="flex items-center gap-1.5 mb-1 text-secondary">
                        <Zap className="w-3.5 h-3.5 fill-current text-streak-orange" />
                        <span className="label-caps text-[8px] font-bold text-secondary">
                          PM STRATEGIC DECISION LENS
                        </span>
                      </div>
                      <p className="text-primary font-medium text-[11px] leading-relaxed">
                        {item.pmDecisionLens}
                      </p>
                    </div>

                    {/* Meta tag unit */}
                    <div className="pt-2 border-t border-slate-50 flex items-center justify-between text-[9px] font-mono text-outline uppercase font-semibold">
                      <span>{item.unit}</span>
                      <span>5 MIN READ</span>
                    </div>

                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="text-center py-12 text-outline font-semibold">
            <p>No matching concepts found.</p>
            <p className="text-xs font-normal mt-1">Try querying "RAG", "Fine-tuning", or "prediction".</p>
          </div>
        )}
      </div>
    </div>
  );
};
export default SearchView;

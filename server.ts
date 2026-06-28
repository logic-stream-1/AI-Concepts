import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini client to prevent crashing on startup if the key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY_AC;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY_AC environment variable is required to generate custom curriculum.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// 1. API: Custom Curriculum Generator using Gemini 3.5-flash with structured JSON schema
app.post("/api/generate-curriculum", async (req, res) => {
  try {
    const { role, goal, notes, links } = req.body;

    if (!role || !goal) {
      return res.status(400).json({ error: "Role and goal are required fields." });
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are a world-class AI/ML training syllabus designer specializing in microlearning.
Your task is to generate a single, highly engaging, technically rigorous but easy-to-grasp microlearning Unit in JSON format.
This custom unit is specifically tailored to the user's role: "${role}" and their direct goal: "${goal}".
${notes ? `Integrate concepts, terms, and context from these personal notes:\n${notes}\n` : ""}
${links && links.length > 0 ? `Ingest knowledge relevant to these links:\n${links.join("\n")}\n` : ""}

The output must strictly conform to the expected schema, which models a Duolingo-style bite-sized curriculum.
The lessons must be practical and teach real-world trade-offs (e.g. latency, cost, reliability) instead of abstract math.
In each lesson, generate EXACTLY ONE visualInfo object. Choose the type of visualInfo that is MOST relevant to the lesson's content:
- "next-token": Best for explaining how models predict, hallucinate, or generate text probabilistically.
- "prompt-comparison": Best for showing the impact of prompt engineering, zero-shot vs few-shot, system prompts, or parameters.
- "decision-matrix": Best for comparing different models (e.g. small vs large, proprietary vs open), or design architectures (e.g. RAG vs fine-tuning).
- "agent-loop": Best for demonstrating autonomous agent steps, loops, planning, tools, or reflection cycles.
- "eval-brief": Best for demonstrating model evals, unit tests, automated benchmarks, or quality guardrails.

Generate EXACTLY 3 interactive lessons in the unit, and a scenario-based unit quiz containing a multiple-choice question with 4 options and a detailed explanation.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Design a custom microlearning unit tailored to a ${role} whose goal is: ${goal}.`,
      config: {
        systemInstruction,
        temperature: 1.0,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING, description: "A unique kebab-case ID, e.g. 'custom-unit-pm-agents'" },
            title: { type: Type.STRING, description: "Highly engaging, literal, Duolingo-style short title of the unit (e.g., 'Deploying Agents for Product Managers')" },
            summary: { type: Type.STRING, description: "A short, concise 2-sentence summary outlining the unit's technical concepts" },
            timeToRead: { type: Type.STRING, description: "Estimated time to complete, e.g. '5 MIN READ'" },
            keyConcepts: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of 3 key takeaways of this custom unit"
            },
            lessons: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: "Lesson id, e.g. 'lesson-1', 'lesson-2', 'lesson-3'" },
                  title: { type: Type.STRING, description: "Clear, engaging lesson name" },
                  subtitle: { type: Type.STRING, description: "Witty, punchy descriptive sub-label" },
                  paragraphs: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Exactly 3 structured paragraphs explaining the technical mechanics simply but accurately for this role."
                  },
                  visualInfo: {
                    type: Type.OBJECT,
                    properties: {
                      type: {
                        type: Type.STRING,
                        description: "Must be exactly one of: 'next-token', 'prompt-comparison', 'decision-matrix', 'agent-loop', 'eval-brief'"
                      },
                      inputSequence: { type: Type.STRING, description: "Required only if type is next-token. The prompt sequence, e.g. 'Generate agent plan for...'" },
                      predictedTokens: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            token: { type: Type.STRING },
                            probability: { type: Type.STRING, description: "e.g. '85% PROBABILITY'" },
                            active: { type: Type.BOOLEAN }
                          }
                        },
                        description: "Required only if type is next-token. Exactly 2 options."
                      },
                      beforePrompt: { type: Type.STRING, description: "Required only if type is prompt-comparison. The less-effective baseline prompt." },
                      afterPrompt: { type: Type.STRING, description: "Required only if type is prompt-comparison. The highly optimized improved prompt." },
                      matrixData: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            title: { type: Type.STRING, description: "The choice name" },
                            criteria: { type: Type.STRING, description: "Why choose this option" },
                            bestFor: { type: Type.STRING, description: "Target use-case" },
                            cost: { type: Type.STRING, description: "Cost or latency trade-offs" }
                          }
                        },
                        description: "Required only if type is decision-matrix. Exactly 3 rows."
                      },
                      agentSteps: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            step: { type: Type.STRING, description: "Short step title" },
                            status: { type: Type.STRING, description: "Must be: 'completed', 'active', or 'pending'" },
                            desc: { type: Type.STRING, description: "Short description of what happens" }
                          }
                        },
                        description: "Required only if type is agent-loop. Exactly 3 logical steps."
                      },
                      evalCriteria: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            requirement: { type: Type.STRING, description: "Product requirement / metric" },
                            testCase: { type: Type.STRING, description: "Evaluation assertion" },
                            result: { type: Type.STRING, description: "e.g. '94% PASS', 'FAILED'" }
                          }
                        },
                        description: "Required only if type is eval-brief. Exactly 3 rows."
                      }
                    },
                    required: ["type"]
                  }
                },
                required: ["id", "title", "subtitle", "paragraphs", "visualInfo"]
              }
            },
            quiz: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING, description: "Dynamic scenario-based multiple choice question applying the lesson content to strategic product decisions" },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Exactly 4 options"
                },
                correctOptionIndex: { type: Type.INTEGER, description: "0-indexed index of correct option" },
                explanation: { type: Type.STRING, description: "Why the correct option is best and others fail" }
              },
              required: ["question", "options", "correctOptionIndex", "explanation"]
            }
          },
          required: ["id", "title", "summary", "timeToRead", "keyConcepts", "lessons", "quiz"]
        },
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from Gemini model.");
    }

    const generatedUnit = JSON.parse(resultText);
    res.json({ success: true, unit: generatedUnit });
  } catch (error: any) {
    console.error("Curriculum generation failed:", error);
    res.status(500).json({ error: error.message || "Failed to generate dynamic curriculum." });
  }
});

// Serve frontend assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Fullstack Server] Running on http://localhost:${PORT}`);
  });
}

startServer();

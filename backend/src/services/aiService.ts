import { GoogleGenerativeAI } from "@google/generative-ai";
import OpenAI from "openai";
import { config } from "../config";
import type {
  AssignmentInput,
  Difficulty,
  QuestionPaper,
  Section,
} from "../types";
import { randomUUID } from "crypto";

// ── Lazy clients ─────────────────────────────────────────────────────────────

let openaiClient: OpenAI | null = null;
let geminiClient: GoogleGenerativeAI | null = null;

function getOpenAIClient(): OpenAI {
  if (!openaiClient)
    openaiClient = new OpenAI({
      apiKey: config.llm.apiKey,
      baseURL: config.llm.baseUrl,
    });
  return openaiClient;
}

function getGeminiClient(): GoogleGenerativeAI {
  if (!geminiClient)
    geminiClient = new GoogleGenerativeAI(config.llm.apiKey);
  return geminiClient;
}

// ── Interfaces ────────────────────────────────────────────────────────────────

interface RawLLMSection {
  title: string;
  instruction: string;
  questions: {
    text: string;
    difficulty: string;
    marks: number;
    answer?: string;
  }[];
}

interface RawLLMResponse {
  timeAllowed: string;
  maximumMarks: number;
  sections: RawLLMSection[];
}

// ── Prompt builder ────────────────────────────────────────────────────────────

function buildPrompt(input: AssignmentInput): { system: string; user: string } {
  const qSummary = input.questionTypes
    .map(
      (qt) =>
        `- ${qt.count} × ${qt.type} (${qt.marks} marks each = ${qt.count * qt.marks} total)`
    )
    .join("\n");

  const totalMarks = input.questionTypes.reduce(
    (sum, qt) => sum + qt.count * qt.marks,
    0
  );

  const system = `You are an expert teacher creating exam question papers for Indian school students (CBSE curriculum).
Your output MUST be valid JSON only — no prose, no markdown fences, no explanations.
Group questions into clearly labeled sections (Section A, Section B, etc.) by question type.
Mark each question with a difficulty (one of: "easy", "moderate", "hard") and its marks value.
Always include an "answer" field with a concise correct answer or solution.
Distribute difficulty roughly as: 40% easy, 40% moderate, 20% hard.`;

  const user = `Create a question paper with the following requirements:

Title: ${input.title}
Subject: ${input.subject}
Class / Grade: ${input.classGrade}
${input.additionalInstructions ? `\nAdditional instructions from teacher: ${input.additionalInstructions}` : ""}

Question composition:
${qSummary}

Total marks: ${totalMarks}

Return JSON in EXACTLY this shape (no other text):
{
  "timeAllowed": "45 minutes",
  "maximumMarks": ${totalMarks},
  "sections": [
    {
      "title": "Section A",
      "instruction": "Attempt all questions. Each carries N marks.",
      "questions": [
        { "text": "question text here", "difficulty": "easy", "marks": 1, "answer": "answer here" }
      ]
    }
  ]
}

One section per question type. Sections titled A, B, C, D in order. Return ONLY the JSON.`;

  return { system, user };
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function normalizeDifficulty(raw: string): Difficulty {
  const d = (raw || "").toLowerCase().trim();
  if (d === "hard" || d === "challenging" || d === "difficult") return "hard";
  if (d === "moderate" || d === "medium") return "moderate";
  return "easy";
}

function stripMarkdownFences(text: string): string {
  let t = text.trim();
  if (t.startsWith("```")) {
    t = t.replace(/^```(?:json)?\s*\n?/, "");
    t = t.replace(/\n?```\s*$/, "");
  }
  return t.trim();
}

function tryParseJson(text: string): RawLLMResponse | null {
  try { return JSON.parse(text); } catch {}

  const stripped = stripMarkdownFences(text);
  try { return JSON.parse(stripped); } catch {}

  const first = stripped.indexOf("{");
  const last = stripped.lastIndexOf("}");
  if (first >= 0 && last > first) {
    try { return JSON.parse(stripped.slice(first, last + 1)); } catch {}
  }
  return null;
}

function parseToPaper(raw: RawLLMResponse, input: AssignmentInput): QuestionPaper {
  const totalMarks = input.questionTypes.reduce(
    (sum, qt) => sum + qt.count * qt.marks,
    0
  );

  const sections: Section[] = (raw.sections || []).map((s, sIdx) => ({
    id: `sec-${sIdx}-${randomUUID().slice(0, 6)}`,
    title: s.title || `Section ${String.fromCharCode(65 + sIdx)}`,
    instruction: s.instruction || "Attempt all questions.",
    questions: (s.questions || []).map((q) => ({
      id: `q-${randomUUID().slice(0, 8)}`,
      text: String(q.text || "").trim(),
      difficulty: normalizeDifficulty(q.difficulty),
      marks: typeof q.marks === "number" ? q.marks : Number(q.marks) || 1,
      answer: q.answer ? String(q.answer).trim() : undefined,
    })),
  }));

  return {
    schoolName: "Delhi Public School, Sector-4, Bokaro",
    subject: input.subject,
    classGrade: input.classGrade,
    timeAllowed: raw.timeAllowed || "45 minutes",
    maximumMarks: raw.maximumMarks || totalMarks,
    sections,
  };
}

// ── Provider-specific callers ─────────────────────────────────────────────────

async function callGemini(system: string, user: string): Promise<string> {
  const client = getGeminiClient();
  const model = client.getGenerativeModel({
    model: config.llm.model,
    systemInstruction: system,
    generationConfig: { temperature: 0.4, responseMimeType: "application/json" },
  });
  const result = await model.generateContent(user);
  return result.response.text();
}

async function callOpenAICompat(system: string, user: string): Promise<string> {
  const completion = await getOpenAIClient().chat.completions.create({
    model: config.llm.model,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    temperature: 0.4,
  });
  return completion.choices?.[0]?.message?.content || "";
}

// ── Main export ───────────────────────────────────────────────────────────────

export async function generateQuestionPaper(
  input: AssignmentInput,
  onProgress?: (label: string, progress: number) => void
): Promise<QuestionPaper> {
  if (!config.llm.apiKey || config.llm.apiKey.includes("PUT_YOUR_KEY")) {
    throw new Error("LLM_API_KEY is not configured. Set it in backend/.env");
  }

  onProgress?.("Analyzing your inputs...", 15);
  const { system, user } = buildPrompt(input);

  onProgress?.("Calling AI service...", 35);
  const provider = (config.llm.provider || "").toLowerCase();
  const raw =
    provider === "gemini" || provider === "google"
      ? await callGemini(system, user)
      : await callOpenAICompat(system, user);

  onProgress?.("Parsing AI response...", 75);
  if (!raw) throw new Error("Empty response from LLM");

  const parsed = tryParseJson(raw);
  if (!parsed) {
    throw new Error(
      "Could not parse LLM response as JSON. Prefix: " + raw.slice(0, 200)
    );
  }

  onProgress?.("Building question paper...", 92);
  const paper = parseToPaper(parsed, input);

  if (
    paper.sections.length === 0 ||
    paper.sections.every((s) => s.questions.length === 0)
  ) {
    throw new Error("AI returned no questions. Try again.");
  }

  return paper;
}

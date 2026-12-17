import { z } from "zod";

/** Eingaben des Lern-Quiz. Wird von der Spielseite an /api/quiz geschickt. */
const context = {
  subject: z.string().trim().min(1).max(60),
  grade: z.number().int().min(1).max(13),
  topic: z.string().trim().max(160).default(""),
};

export const quizRequestSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("generate"),
    ...context,
    photo: z
      .object({
        mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]),
        data: z.string().min(1).max(2_000_000).regex(/^[A-Za-z0-9+/=]+$/),
      })
      .nullish(),
  }),
  z.object({
    action: z.literal("explain"),
    ...context,
    question: z.string().trim().min(1).max(600),
    options: z.array(z.string().max(300)).length(4),
    correctIndex: z.number().int().min(0).max(3),
    chosenIndex: z.number().int().min(-1).max(3),
  }),
  z.object({
    action: z.literal("coach"),
    ...context,
    correct: z.number().int().min(0).max(10),
    total: z.number().int().min(1).max(10),
    mistakes: z
      .array(
        z.object({
          question: z.string().max(600),
          correct: z.string().max(300),
          chosen: z.string().max(300).optional(),
        }),
      )
      .max(10),
  }),
  z.object({ action: z.literal("report"), ...context, question: z.string().trim().min(1).max(600) }),
]);

export type QuizRequest = z.infer<typeof quizRequestSchema>;

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const rawQuestionSchema = z.object({
  question: z.string().trim().min(1),
  options: z.array(z.string().trim().min(1)).length(4),
  correctIndex: z.number().int().min(0).max(3),
  explanation: z.string().default(""),
});

export const QUIZ_LENGTH = 10;

/**
 * Prüft die Antwort der KI und mischt die Antwortmöglichkeiten, damit die richtige
 * Antwort nicht immer an derselben Stelle steht. Liefert genau 10 Fragen oder null.
 */
export function normalizeQuestions(raw: unknown, random: () => number = Math.random): QuizQuestion[] | null {
  const list = (raw as { questions?: unknown } | null)?.questions;
  if (!Array.isArray(list)) return null;
  const result: QuizQuestion[] = [];
  for (const entry of list) {
    const parsed = rawQuestionSchema.safeParse(entry);
    if (!parsed.success) continue;
    const q = parsed.data;
    if (new Set(q.options.map((o) => o.toLowerCase())).size !== 4) continue;
    const order = [0, 1, 2, 3];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      const a = order[i] ?? 0;
      order[i] = order[j] ?? 0;
      order[j] = a;
    }
    result.push({
      question: q.question,
      options: order.map((index) => q.options[index] ?? ""),
      correctIndex: order.indexOf(q.correctIndex),
      explanation: q.explanation.trim(),
    });
    if (result.length === QUIZ_LENGTH) return result;
  }
  return null;
}

import { createFileRoute } from "@tanstack/react-router";

import { quizRequestSchema } from "@/lib/quiz";

// KI-Dienst des Lern-Quiz. Wird nur von der Spielseite (/untis/game.html) aufgerufen.
export const Route = createFileRoute("/api/quiz")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Ungültige Anfrage." }, { status: 400 });
        }
        const parsed = quizRequestSchema.safeParse(body);
        if (!parsed.success) return Response.json({ error: "Bitte prüfe Fach, Klasse und Thema." }, { status: 400 });
        const input = parsed.data;
        const { generateQuiz, explainAnswer, coachRound, QuizError } = await import("@/lib/quiz.server");
        try {
          if (input.action === "generate") return Response.json({ questions: await generateQuiz(input) });
          if (input.action === "explain") return Response.json({ text: await explainAnswer(input) });
          if (input.action === "coach") return Response.json({ text: await coachRound(input) });
          console.warn("quiz question reported", { subject: input.subject, grade: input.grade, question: input.question });
          return Response.json({ ok: true });
        } catch (error) {
          if (error instanceof QuizError) return Response.json({ error: error.message }, { status: error.status });
          console.error("quiz route error", error);
          return Response.json({ error: "Der KI-Lernhelfer hat gerade ein Problem." }, { status: 500 });
        }
      },
    },
  },
});

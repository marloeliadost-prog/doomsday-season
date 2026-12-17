import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { normalizeQuestions } from "@/lib/quiz";

type Ball = { x: number; y: number; r: number; dx: number; dy: number };
type Rect = { x: number; y: number; w: number; h: number };
type Hit = { nx: number; ny: number; depth: number; corner: boolean };
type Sides = { left: boolean; right: boolean; top: boolean; bottom: boolean };
type Physics = {
  collide(ball: Ball, rect: Rect, ex?: Sides): Hit | null;
  applyHit(ball: Ball, hit: Hit): void;
};
type Season = { key: string; name: string; month: number; paddles: unknown[]; balls: unknown[]; effects: unknown[] };
type Seasons = {
  SEASONS: Season[];
  seasonForDate(d: Date): Season & { image?: string };
  canBuy(item: unknown, d: Date): boolean;
};

function load<T>(file: string, name: string): T {
  const code = readFileSync(path.resolve(process.cwd(), "public/untis", file), "utf8");
  const root: Record<string, unknown> = {};
  new Function("globalThis", code).call(root, root);
  return root[name] as T;
}
const physics = load<Physics>("physics.js", "UntisPhysics");
const seasons = load<Seasons>("seasons.js", "UntisSeasons");

describe("Ball-Physik an Block-Ecken", () => {
  const rect = { x: 100, y: 100, w: 60, h: 20 };

  it("spiegelt an einer Ecke genau eine Achse und behält das Tempo", () => {
    const ball = { x: 96, y: 97, r: 6, dx: 3, dy: 4 };
    const hit = physics.collide(ball, rect);
    expect(hit).not.toBeNull();
    if (!hit) return;
    expect(Math.abs(hit.nx) + Math.abs(hit.ny)).toBe(1);
    physics.applyHit(ball, hit);
    expect(Math.hypot(ball.dx, ball.dy)).toBeCloseTo(5);
    expect([Math.abs(ball.dx), Math.abs(ball.dy)]).toEqual([3, 4]);
  });

  it("behandelt die Naht zwischen zwei Blöcken wie eine glatte Fläche", () => {
    // Ball fliegt nach unten auf die Naht; die linke Seite ist vom Nachbarblock verdeckt.
    const ball = { x: 98, y: 96, r: 6, dx: 3, dy: 4 };
    const hit = physics.collide(ball, rect, { left: false, right: true, top: true, bottom: true });
    expect(hit).toMatchObject({ nx: 0, ny: -1 });
  });

  it("prallt nicht ab, wenn der Ball sich schon vom Block entfernt", () => {
    expect(physics.collide({ x: 96, y: 97, r: 6, dx: -3, dy: -4 }, rect)).toBeNull();
  });
});

describe("Monats-Seasons", () => {
  it("hat 12 Seasons, eine pro Monat, mit je 14 exklusiven Items", () => {
    expect(seasons.SEASONS).toHaveLength(12);
    seasons.SEASONS.forEach((s, month) => {
      expect(s.month).toBe(month);
      expect(s.paddles.length + s.balls.length + s.effects.length).toBe(14);
    });
  });

  it("zeigt im Dezember die Doomsday-Season mit dem eigenen Hintergrundbild", () => {
    const december = seasons.seasonForDate(new Date(2026, 11, 17));
    expect(december.key).toBe("doomsday");
    expect(december.image).toMatch(/doomsday-backdrop/);
  });

  it("verkauft Season-Items nur im Monat ihrer Season", () => {
    const item = seasons.seasonForDate(new Date(2026, 11, 17)).paddles[0];
    expect(seasons.canBuy(item, new Date(2026, 11, 31))).toBe(true);
    expect(seasons.canBuy(item, new Date(2027, 0, 1))).toBe(false);
  });
});

describe("KI-Lern-Quiz", () => {
  const question = (i: number) => ({
    question: `Frage ${i}`,
    options: ["A", "B", "C", "D"],
    correctIndex: 2,
    explanation: "weil",
  });

  it("liefert genau 10 Fragen und behält beim Mischen die richtige Antwort", () => {
    const result = normalizeQuestions({ questions: Array.from({ length: 12 }, (_, i) => question(i)) });
    expect(result).toHaveLength(10);
    result?.forEach((q) => expect(q.options[q.correctIndex]).toBe("C"));
  });

  it("lehnt eine unvollständige Runde ab", () => {
    const list = Array.from({ length: 9 }, (_, i) => question(i));
    expect(normalizeQuestions({ questions: [...list, { ...question(9), options: ["A", "B"] }] })).toBeNull();
  });
});

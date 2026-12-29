import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  createInitialState,
  isSectionVisible,
  sanitizeTab,
  sanitizeTheme,
  selectExampleOption,
  selectPracticeOption,
  togglePracticeSolution,
  updateHyperbolaParams,
} from "../../src/core/app-state.js";
import {
  buildCarGraphPoints,
  buildCurvePath,
  buildHyperbolaPresets,
  clampNumber,
  computeInverseY,
  computeTravelTime,
  generateHyperbolaPoints,
} from "../../src/core/hyperbola-math.js";
import { PRACTICE_QUESTIONS, evaluatePracticeScore } from "../../src/core/questions-data.js";

describe("Rumus Perbandingan Berbalik Nilai (hyperbola-math)", () => {
  it("menghitung y = k/x secara konsisten dan menolak x <= 0", () => {
    expect(computeInverseY(12, 3)).toBe(4);
    expect(computeInverseY(12, 6)).toBe(2);
    expect(computeInverseY(12, 12)).toBe(1);
    expect(() => computeInverseY(12, 0)).toThrow(RangeError);
    expect(() => computeInverseY(12, -2)).toThrow(RangeError);
  });

  it("properti invarian hasil kali x * y mendekati k (fast-check)", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 4, max: 24 }),
        fc.integer({ min: 2, max: 24 }).map((n) => n / 2),
        (k, x) => {
          const y = computeInverseY(k, x);
          expect(Math.abs(x * y - k)).toBeLessThanOrEqual(0.15);
        },
      ),
    );
  });

  it("titik kurva hiperbola selalu berada dalam batas kotak grafik tanpa clipPath", () => {
    fc.assert(
      fc.property(fc.integer({ min: 4, max: 24 }), (k) => {
        const points = generateHyperbolaPoints(k, 0.5, 14, 14, 60);
        expect(points.length).toBeGreaterThan(0);
        for (const pt of points) {
          expect(pt.x).toBeGreaterThanOrEqual(0.5);
          expect(pt.x).toBeLessThanOrEqual(14.001);
          expect(pt.y).toBeGreaterThan(0);
          expect(pt.y).toBeLessThanOrEqual(14.001);
        }
      }),
    );
  });

  it("menghitung waktu tempuh mobil jarak 60 km secara tepat", () => {
    expect(computeTravelTime(60)).toEqual({ hours: 1, minutes: 60 });
    expect(computeTravelTime(90).minutes).toBe(40);
    expect(computeTravelTime(120).minutes).toBe(30);
  });

  it("membangun path SVG, titik preset A-B-C, dan titik grafik mobil dengan benar", () => {
    const presets = buildHyperbolaPresets(12);
    expect(presets).toEqual([
      { label: "A", x: 3, y: 4 },
      { label: "B", x: 6, y: 2 },
      { label: "C", x: 12, y: 1 },
    ]);

    const bounds = {
      width: 520,
      height: 360,
      padding: { top: 30, right: 30, bottom: 50, left: 60 },
      maxX: 14,
      maxY: 14,
    };
    const path = buildCurvePath(generateHyperbolaPoints(12, 0.5, 14, 14, 20), bounds);
    expect(path.startsWith("M ")).toBe(true);
    expect(buildCurvePath([], bounds)).toBe("");

    expect(buildCarGraphPoints(false)).toHaveLength(6);
    expect(buildCarGraphPoints(true)).toHaveLength(7);
  });

  it("clampNumber aman terhadap input bukan angka", () => {
    expect(clampNumber("abc", 1, 10, 5)).toBe(5);
    expect(clampNumber(-5, 1, 10, 5)).toBe(1);
    expect(clampNumber(99, 1, 10, 5)).toBe(10);
  });
});

describe("State Aplikasi & Penilaian Latihan (app-state + questions-data)", () => {
  it("memvalidasi tab dan tema dengan aman", () => {
    expect(sanitizeTab("lab")).toBe("lab");
    expect(sanitizeTab("tidak-ada")).toBe("all");
    expect(sanitizeTheme("dark")).toBe("dark");
    expect(sanitizeTheme("sepia")).toBe("light");
    expect(isSectionVisible("all", "teori")).toBe(true);
    expect(isSectionVisible("lab", "teori")).toBe(false);
    expect(isSectionVisible("lab", "lab")).toBe(true);
  });

  it("memperbarui Contoh Soal 6 dan otomatis menyalakan titik target saat benar", () => {
    const initial = createInitialState();
    const wrong = selectExampleOption(initial, "EE");
    expect(wrong.isCorrect).toBe(false);
    expect(wrong.nextState.exampleShowSolution).toBe(true);
    expect(wrong.nextState.showTargetOnGraph).toBe(false);

    const right = selectExampleOption(wrong.nextState, "GG");
    expect(right.isCorrect).toBe(true);
    expect(right.nextState.showTargetOnGraph).toBe(true);
  });

  it("menghitung skor latihan soal 9-12 secara akurat", () => {
    let state = createInitialState();
    state = updateHyperbolaParams(state, { k: 18, xVal: 6 });
    expect(state.k).toBe(18);
    expect(state.xVal).toBe(6);

    for (const q of PRACTICE_QUESTIONS) {
      const res = selectPracticeOption(state, q.id, q.finalAnswerKey);
      expect(res.isCorrect).toBe(true);
      state = res.nextState;
    }

    const score = evaluatePracticeScore(state.practiceAnswers);
    expect(score).toEqual({ answeredCount: 4, correctCount: 4, totalCount: 4, percent: 100 });

    const toggled = togglePracticeSolution(state, 9);
    expect(toggled.revealedSolutions[9]).toBe(true);
  });
});

import { HYPERBOLA_DEFAULTS, clampNumber } from "./hyperbola-math.js";
import { EXAMPLE_OPTIONS, PRACTICE_QUESTIONS } from "./questions-data.js";

/**
 * @typedef {"all" | "teori" | "lab" | "contoh" | "latihan"} TabId
 * @typedef {{
 *   activeTab: TabId,
 *   teacherMode: boolean,
 *   forceShowSolutions: boolean,
 *   k: number,
 *   xVal: number,
 *   exampleSelectedKey: string | null,
 *   exampleShowSolution: boolean,
 *   showTargetOnGraph: boolean,
 *   activeCarPointIndex: number | null,
 *   testSpeed: number,
 *   practiceAnswers: Record<number, string>,
 *   revealedSolutions: Record<number, boolean>
 * }} AppState
 */

/** @type {readonly TabId[]} */
export const VALID_TABS = Object.freeze(["all", "teori", "lab", "contoh", "latihan"]);

/**
 * Memvalidasi nama tab agar selalu termasuk daftar resmi.
 * @param {unknown} rawTab
 * @returns {TabId}
 */
export function sanitizeTab(rawTab) {
  if (typeof rawTab !== "string") return "all";
  for (const tab of VALID_TABS) {
    if (tab === rawTab) return tab;
  }
  return "all";
}

/**
 * Memvalidasi pilihan tema Light/Dark.
 * @param {unknown} rawTheme
 * @returns {"light" | "dark"}
 */
export function sanitizeTheme(rawTheme) {
  return rawTheme === "dark" ? "dark" : "light";
}

/**
 * Membuat state awal aplikasi yang konsisten dan deterministik.
 * @returns {AppState}
 */
export function createInitialState() {
  return {
    activeTab: "all",
    teacherMode: false,
    forceShowSolutions: false,
    k: HYPERBOLA_DEFAULTS.k,
    xVal: HYPERBOLA_DEFAULTS.x,
    exampleSelectedKey: null,
    exampleShowSolution: false,
    showTargetOnGraph: false,
    activeCarPointIndex: null,
    testSpeed: 90,
    practiceAnswers: {},
    revealedSolutions: {},
  };
}

/**
 * Menentukan apakah seksi tertentu harus tampil pada tab aktif.
 * @param {TabId} activeTab
 * @param {Exclude<TabId, "all">} sectionId
 * @returns {boolean}
 */
export function isSectionVisible(activeTab, sectionId) {
  return activeTab === "all" || activeTab === sectionId;
}

/**
 * Memperbarui parameter Lab Hiperbola dengan validasi rentang.
 * @param {AppState} prev
 * @param {{ k?: number, xVal?: number }} patch
 * @returns {AppState}
 */
export function updateHyperbolaParams(prev, patch) {
  const nextK =
    patch.k === undefined
      ? prev.k
      : clampNumber(patch.k, HYPERBOLA_DEFAULTS.minK, HYPERBOLA_DEFAULTS.maxK, prev.k);
  const nextX =
    patch.xVal === undefined
      ? prev.xVal
      : clampNumber(patch.xVal, HYPERBOLA_DEFAULTS.minX, HYPERBOLA_DEFAULTS.maxX, prev.xVal);
  return { ...prev, k: nextK, xVal: nextX };
}

/**
 * Memproses jawaban Contoh Soal 6 dan menyalakan titik target jika jawaban benar.
 * @param {AppState} prev
 * @param {string} optionKey
 * @returns {{ nextState: AppState, isCorrect: boolean }}
 */
export function selectExampleOption(prev, optionKey) {
  const matched = EXAMPLE_OPTIONS.find((opt) => opt.key === optionKey);
  if (!matched) {
    return { nextState: prev, isCorrect: false };
  }
  return {
    nextState: {
      ...prev,
      exampleSelectedKey: matched.key,
      exampleShowSolution: true,
      showTargetOnGraph: matched.isCorrect ? true : prev.showTargetOnGraph,
    },
    isCorrect: matched.isCorrect,
  };
}

/**
 * Memproses jawaban pada salah satu soal latihan 9-12.
 * @param {AppState} prev
 * @param {number} questionId
 * @param {string} optionKey
 * @returns {{ nextState: AppState, isCorrect: boolean }}
 */
export function selectPracticeOption(prev, questionId, optionKey) {
  const question = PRACTICE_QUESTIONS.find((item) => item.id === questionId);
  if (!question) {
    return { nextState: prev, isCorrect: false };
  }
  const matched = question.options.find((opt) => opt.key === optionKey);
  if (!matched) {
    return { nextState: prev, isCorrect: false };
  }
  return {
    nextState: {
      ...prev,
      practiceAnswers: { ...prev.practiceAnswers, [questionId]: matched.key },
    },
    isCorrect: matched.isCorrect,
  };
}

/**
 * Mengubah visibilitas pembahasan pada satu nomor soal latihan.
 * @param {AppState} prev
 * @param {number} questionId
 * @returns {AppState}
 */
export function togglePracticeSolution(prev, questionId) {
  const current = Boolean(prev.revealedSolutions[questionId]);
  return {
    ...prev,
    revealedSolutions: { ...prev.revealedSolutions, [questionId]: !current },
  };
}

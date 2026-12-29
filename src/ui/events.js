import {
  sanitizeTab,
  selectExampleOption,
  selectPracticeOption,
  togglePracticeSolution,
  updateHyperbolaParams,
} from "../core/app-state.js";
import { HYPERBOLA_DEFAULTS, clampNumber } from "../core/hyperbola-math.js";
import { launchConfetti } from "./confetti.js";
import { renderMathInContainer } from "./dom.js";
import { toggleTheme } from "./theme.js";

/** @typedef {import("../core/app-state.js").AppState} AppState */
/**
 * @typedef {{
 *   getState: () => AppState,
 *   setState: (updater: (prev: AppState) => AppState) => void,
 *   subscribe: (listener: (state: AppState) => void, options?: { signal?: AbortSignal }) => () => void
 * }} AppStore
 */

/**
 * Membuat peta handler klik berbasis atribut data-action.
 * @param {AppStore} store
 * @param {HTMLDialogElement} worksheetDialog
 * @param {HTMLElement} themeBtn
 * @returns {Record<string, (target: HTMLElement | SVGElement) => void>}
 */
function buildClickHandlers(store, worksheetDialog, themeBtn) {
  return {
    "select-tab": (el) => {
      const tab = sanitizeTab(el.dataset.tab);
      store.setState((prev) => ({ ...prev, activeTab: tab }));
      if (el.dataset.scrollTarget) {
        const target = document.querySelector(`[data-section="${el.dataset.scrollTarget}"]`);
        if (target instanceof HTMLElement) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    },
    "toggle-teacher-mode": () =>
      store.setState((prev) => ({ ...prev, teacherMode: !prev.teacherMode })),
    "toggle-force-solutions": () =>
      store.setState((prev) => ({ ...prev, forceShowSolutions: !prev.forceShowSolutions })),
    "toggle-theme": () => toggleTheme(themeBtn),
    "open-worksheet": () => {
      worksheetDialog.showModal();
      renderMathInContainer(worksheetDialog);
    },
    "print-worksheet": () => window.print(),
    "reset-lab": () =>
      store.setState((prev) => ({ ...prev, k: HYPERBOLA_DEFAULTS.k, xVal: HYPERBOLA_DEFAULTS.x })),
    "toggle-car-target": () =>
      store.setState((prev) => ({
        ...prev,
        showTargetOnGraph: !prev.showTargetOnGraph,
        activeCarPointIndex: null,
      })),
    "select-car-point": (el) => {
      const idx = Number(el.dataset.pointIndex);
      if (Number.isInteger(idx)) {
        store.setState((prev) => ({ ...prev, activeCarPointIndex: idx }));
      }
    },
    "answer-example": (el) => {
      const { nextState, isCorrect } = selectExampleOption(
        store.getState(),
        el.dataset.optionKey ?? "",
      );
      store.setState(() => nextState);
      if (isCorrect) launchConfetti();
    },
    "toggle-example-solution": () =>
      store.setState((prev) => ({ ...prev, exampleShowSolution: !prev.exampleShowSolution })),
    "answer-practice": (el) => {
      const qId = Number(el.dataset.questionId);
      const { nextState, isCorrect } = selectPracticeOption(
        store.getState(),
        qId,
        el.dataset.optionKey ?? "",
      );
      store.setState(() => nextState);
      if (isCorrect) launchConfetti();
    },
    "toggle-practice-solution": (el) =>
      store.setState((prev) => togglePracticeSolution(prev, Number(el.dataset.questionId))),
    "reset-practice": () =>
      store.setState((prev) => ({ ...prev, practiceAnswers: {}, revealedSolutions: {} })),
  };
}

/**
 * Memasang seluruh delegasi event klik, keyboard titik SVG, dan input.
 * @param {AppStore} store
 * @param {HTMLDialogElement} worksheetDialog
 * @param {HTMLElement} themeBtn
 * @param {AbortSignal} signal
 */
export function bindAppEvents(store, worksheetDialog, themeBtn, signal) {
  const clickHandlers = buildClickHandlers(store, worksheetDialog, themeBtn);

  /** @param {Event} event */
  const handleActionEvent = (event) => {
    if (!(event.target instanceof Element)) return;
    const actionEl = event.target.closest("[data-action]");
    if (!(actionEl instanceof HTMLElement || actionEl instanceof SVGElement)) return;
    const handler = clickHandlers[actionEl.dataset.action ?? ""];
    if (handler) handler(actionEl);
  };

  document.addEventListener("click", handleActionEvent, { signal });

  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      if (!(event.target instanceof SVGElement)) return;
      if (event.target.dataset.action !== "select-car-point") return;
      event.preventDefault();
      handleActionEvent(event);
    },
    { signal },
  );

  document.addEventListener(
    "input",
    (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement)) return;
      if (target.dataset.ref === "k-slider") {
        store.setState((prev) => updateHyperbolaParams(prev, { k: Number(target.value) }));
      } else if (target.dataset.ref === "x-slider") {
        store.setState((prev) => updateHyperbolaParams(prev, { xVal: Number(target.value) }));
      } else if (target.dataset.ref === "speed-input") {
        const nextSpeed = clampNumber(target.value, 1, 500, 90);
        store.setState((prev) => ({ ...prev, testSpeed: nextSpeed }));
      }
    },
    { signal },
  );
}

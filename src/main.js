import { createInitialState, isSectionVisible } from "./core/app-state.js";
import { createStore } from "./core/store.js";
import { qs, qsDialog, qsTemplate, renderMathInContainer } from "./ui/dom.js";
import { bindAppEvents } from "./ui/events.js";
import { renderExampleSection } from "./ui/example-view.js";
import { renderLabSection } from "./ui/lab-view.js";
import { renderPracticeSection } from "./ui/practice-view.js";
import { applyTheme, loadStoredTheme } from "./ui/theme.js";

/** @typedef {import("./core/app-state.js").AppState} AppState */
/** @typedef {import("./core/app-state.js").TabId} TabId */

/**
 * Merender header navigasi tab, banner Mode Guru, dan visibilitas keempat seksi.
 * @param {AppState} state
 */
function renderShell(state) {
  const tabButtons = document.querySelectorAll('[data-action="select-tab"]');
  for (const node of tabButtons) {
    if (!(node instanceof HTMLElement)) continue;
    const isActive = node.dataset.tab === state.activeTab;
    node.dataset.state = isActive ? "active" : "idle";
    node.setAttribute("aria-pressed", String(isActive));
  }

  const teacherBtn = qs(document, '[data-action="toggle-teacher-mode"]');
  teacherBtn.dataset.state = state.teacherMode ? "active" : "idle";
  teacherBtn.setAttribute("aria-pressed", String(state.teacherMode));

  qs(document, '[data-ref="teacher-bar"]').dataset.state = state.teacherMode ? "open" : "closed";

  const forceBtn = qs(document, '[data-action="toggle-force-solutions"]');
  forceBtn.setAttribute("aria-pressed", String(state.forceShowSolutions));
  forceBtn.textContent = state.forceShowSolutions
    ? "Sembunyikan Kunci Jawaban"
    : "Tampilkan Semua Kunci & Pembahasan";

  /** @type {readonly Exclude<TabId, "all">[]} */
  const sections = ["teori", "lab", "contoh", "latihan"];
  for (const id of sections) {
    const el = qs(document, `[data-section="${id}"]`);
    el.dataset.state = isSectionVisible(state.activeTab, id) ? "open" : "closed";
  }
}

function bootstrap() {
  const controller = new AbortController();
  const store = createStore(createInitialState());
  const labEl = qs(document, '[data-section="lab"]');
  const exampleEl = qs(document, '[data-section="contoh"]');
  const practiceEl = qs(document, '[data-section="latihan"]');
  const worksheetDialog = qsDialog(document, '[data-ui="worksheet-dialog"]');
  const themeBtn = qs(document, '[data-action="toggle-theme"]');
  const templates = {
    cardTemplate: qsTemplate(document, '[data-ui="practice-card-template"]'),
    optionTemplate: qsTemplate(document, '[data-ui="choice-option-template"]'),
    stepTemplate: qsTemplate(document, '[data-ui="solution-step-template"]'),
  };

  applyTheme(loadStoredTheme(), themeBtn);

  /** @param {AppState} state */
  const renderAll = (state) => {
    renderShell(state);
    renderLabSection(labEl, state);
    renderExampleSection(exampleEl, templates.optionTemplate, state);
    renderPracticeSection(practiceEl, templates, state);
  };

  store.subscribe(renderAll, { signal: controller.signal });
  bindAppEvents(store, worksheetDialog, themeBtn, controller.signal);
  renderAll(store.getState());
  renderMathInContainer(document.body);
  window.addEventListener("load", () => renderMathInContainer(document.body), {
    once: true,
    signal: controller.signal,
  });
}

bootstrap();

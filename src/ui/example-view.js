import { buildCarGraphPoints, computeTravelTime } from "../core/hyperbola-math.js";
import { EXAMPLE_OPTIONS } from "../core/questions-data.js";
import { renderCarGraphSvg } from "./car-graph-svg.js";
import { cloneTemplateElement, qs, qsInput, qsSvg, renderMathInContainer } from "./dom.js";

/** @typedef {import("../core/app-state.js").AppState} AppState */

/**
 * Merender daftar tombol opsi pilihan ganda untuk Contoh Soal 6.
 * @param {HTMLElement} listEl
 * @param {HTMLTemplateElement} optionTemplate
 * @param {string | null} selectedKey
 */
function renderExampleOptions(listEl, optionTemplate, selectedKey) {
  /** @type {HTMLElement[]} */
  const items = [];

  for (const opt of EXAMPLE_OPTIONS) {
    const button = cloneTemplateElement(optionTemplate);
    button.dataset.action = "answer-example";
    button.dataset.optionKey = opt.key;
    button.setAttribute("aria-pressed", String(selectedKey === opt.key));
    button.setAttribute("aria-label", `Pilihan ${opt.key}: ${opt.label}`);

    qs(button, '[data-ref="opt-key"]').textContent = `(${opt.key})`;
    qs(button, '[data-ref="opt-label"]').textContent = opt.label;
    const badgeEl = qs(button, '[data-ref="opt-status"]');

    if (selectedKey === opt.key) {
      button.dataset.state = opt.isCorrect ? "correct" : "wrong";
      badgeEl.textContent = opt.isCorrect ? "✓" : "✕";
    } else {
      button.dataset.state = "idle";
      badgeEl.textContent = "";
    }

    items.push(button);
  }

  listEl.replaceChildren(...items);
}

/**
 * Memperbarui tooltip informasi titik aktif pada grafik Contoh Soal 6.
 * @param {HTMLElement} tooltipEl
 * @param {boolean} showTarget
 * @param {number | null} activeIndex
 */
function renderCarTooltip(tooltipEl, showTarget, activeIndex) {
  const points = buildCarGraphPoints(showTarget);
  const pt = activeIndex === null ? null : (points[activeIndex] ?? null);

  if (!pt) {
    tooltipEl.textContent =
      "Arahkan kursor atau klik sembarang titik pada kurva untuk memeriksa hasil kali v × t.";
    return;
  }

  const timeText = pt.isQuestionTarget ? "40 menit (2/3 jam)" : `${pt.t} jam`;
  tooltipEl.textContent = `Titik Aktif: v = ${pt.v} km/jam, waktu = ${timeText} → v × t = 60 km`;
}

/**
 * Merender seluruh Seksi Contoh Soal 6 (grafik, opsi, pembahasan, kalkulator).
 * @param {HTMLElement} sectionEl
 * @param {HTMLTemplateElement} optionTemplate
 * @param {AppState} state
 */
export function renderExampleSection(sectionEl, optionTemplate, state) {
  renderCarGraphSvg(
    qsSvg(sectionEl, '[data-ref="car-svg"]'),
    state.showTargetOnGraph,
    state.activeCarPointIndex,
  );

  const toggleTargetBtn = qs(sectionEl, '[data-action="toggle-car-target"]');
  toggleTargetBtn.dataset.state = state.showTargetOnGraph ? "active" : "idle";
  toggleTargetBtn.setAttribute("aria-pressed", String(state.showTargetOnGraph));
  toggleTargetBtn.textContent = state.showTargetOnGraph
    ? "✓ Titik Soal (90 km/jam)"
    : "+ Titik Soal (90 km/jam)";

  renderCarTooltip(
    qs(sectionEl, '[data-ref="car-tooltip"]'),
    state.showTargetOnGraph,
    state.activeCarPointIndex,
  );

  renderExampleOptions(
    qs(sectionEl, '[data-ref="example-options"]'),
    optionTemplate,
    state.exampleSelectedKey,
  );

  const solutionBtn = qs(sectionEl, '[data-action="toggle-example-solution"]');
  solutionBtn.setAttribute("aria-expanded", String(state.exampleShowSolution));
  qs(solutionBtn, '[data-ref="example-solution-label"]').textContent = state.exampleShowSolution
    ? "Sembunyikan Pembahasan Formal"
    : "Lihat Pembahasan Lengkap SMA";

  const solutionBox = qs(sectionEl, '[data-ref="example-solution"]');
  const wasClosed = solutionBox.dataset.state === "closed";
  solutionBox.dataset.state = state.exampleShowSolution ? "open" : "closed";
  if (wasClosed && state.exampleShowSolution) {
    renderMathInContainer(solutionBox);
  }

  const speedInput = qsInput(sectionEl, '[data-ref="speed-input"]');
  if (document.activeElement !== speedInput) {
    speedInput.value = String(state.testSpeed);
  }
  const travel = computeTravelTime(state.testSpeed);
  qs(sectionEl, '[data-ref="speed-output"]').textContent = `${travel.minutes} menit`;
}

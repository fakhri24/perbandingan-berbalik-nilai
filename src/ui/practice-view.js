import { PRACTICE_QUESTIONS, evaluatePracticeScore } from "../core/questions-data.js";
import { cloneTemplateElement, qs, renderMathInContainer } from "./dom.js";

/** @typedef {import("../core/app-state.js").AppState} AppState */
/** @typedef {import("../core/questions-data.js").PracticeQuestion} PracticeQuestion */

/**
 * Menentukan status visual satu tombol pilihan ganda pada soal latihan.
 * @param {string | undefined} selectedKey
 * @param {string} optionKey
 * @param {boolean} isCorrect
 * @param {boolean} isSolutionOpen
 * @returns {"correct" | "wrong" | "hint" | "idle"}
 */
function resolveOptionState(selectedKey, optionKey, isCorrect, isSolutionOpen) {
  if (selectedKey === optionKey) {
    return isCorrect ? "correct" : "wrong";
  }
  if (isSolutionOpen && isCorrect) {
    return "hint";
  }
  return "idle";
}

/**
 * Membangun daftar tombol pilihan ganda untuk satu soal latihan.
 * @param {PracticeQuestion} question
 * @param {HTMLTemplateElement} optionTemplate
 * @param {string | undefined} selectedKey
 * @param {boolean} isSolutionOpen
 * @returns {HTMLElement[]}
 */
function buildQuestionOptions(question, optionTemplate, selectedKey, isSolutionOpen) {
  /** @type {HTMLElement[]} */
  const buttons = [];

  for (const opt of question.options) {
    const button = cloneTemplateElement(optionTemplate);
    const stateName = resolveOptionState(selectedKey, opt.key, opt.isCorrect, isSolutionOpen);
    button.dataset.action = "answer-practice";
    button.dataset.questionId = String(question.id);
    button.dataset.optionKey = opt.key;
    button.dataset.state = stateName;
    button.setAttribute("aria-pressed", String(selectedKey === opt.key));
    button.setAttribute("aria-label", `Soal ${question.id}, pilihan ${opt.key}: ${opt.label}`);

    qs(button, '[data-ref="opt-key"]').textContent = `(${opt.key})`;
    qs(button, '[data-ref="opt-label"]').textContent = opt.label;
    const statusEl = qs(button, '[data-ref="opt-status"]');
    if (selectedKey === opt.key) {
      statusEl.textContent = opt.isCorrect ? "✓" : "✕";
    } else {
      statusEl.textContent = "";
    }
    buttons.push(button);
  }

  return buttons;
}

/**
 * Membangun langkah-langkah pembahasan matematis untuk satu soal latihan.
 * @param {PracticeQuestion} question
 * @param {HTMLTemplateElement} stepTemplate
 * @returns {HTMLElement[]}
 */
function buildSolutionSteps(question, stepTemplate) {
  /** @type {HTMLElement[]} */
  const nodes = [];

  for (const step of question.steps) {
    const item = cloneTemplateElement(stepTemplate);
    qs(item, '[data-ref="step-title"]').textContent = step.title;
    qs(item, '[data-ref="step-explanation"]').textContent = step.explanation;
    qs(item, '[data-ref="step-math"]').textContent = step.math;
    nodes.push(item);
  }

  return nodes;
}

/**
 * Merender satu kartu soal latihan 9–12 menggunakan HTML5 template.
 * @param {PracticeQuestion} question
 * @param {number} index
 * @param {AppState} state
 * @param {{
 *   cardTemplate: HTMLTemplateElement,
 *   optionTemplate: HTMLTemplateElement,
 *   stepTemplate: HTMLTemplateElement
 * }} templates
 * @returns {HTMLElement}
 */
function buildPracticeCard(question, index, state, templates) {
  const card = cloneTemplateElement(templates.cardTemplate);
  const selectedKey = state.practiceAnswers[question.id];
  const hasAnswered = Boolean(selectedKey);
  const isCorrect = selectedKey === question.finalAnswerKey;
  const isSolutionOpen = state.forceShowSolutions || Boolean(state.revealedSolutions[question.id]);

  qs(card, '[data-ref="q-number"]').textContent = String(question.id);
  qs(card, '[data-ref="q-kicker"]').textContent = `Soal Latihan #${index + 1}`;
  qs(card, '[data-ref="q-text"]').textContent = question.text;

  const feedbackEl = qs(card, '[data-ref="q-feedback"]');
  if (hasAnswered) {
    feedbackEl.dataset.state = isCorrect ? "correct" : "wrong";
    feedbackEl.textContent = isCorrect ? "✓ Benar" : "✕ Belum Tepat";
  } else {
    feedbackEl.dataset.state = "closed";
    feedbackEl.textContent = "";
  }

  const optionsGrid = qs(card, '[data-ref="q-options"]');
  optionsGrid.replaceChildren(
    ...buildQuestionOptions(question, templates.optionTemplate, selectedKey, isSolutionOpen),
  );

  const toggleBtn = qs(card, '[data-action="toggle-practice-solution"]');
  toggleBtn.dataset.questionId = String(question.id);
  toggleBtn.setAttribute("aria-expanded", String(isSolutionOpen));
  const labelText = isSolutionOpen
    ? "Sembunyikan Pembahasan Formal"
    : "Lihat Pembahasan Langkah Demi Langkah";
  toggleBtn.textContent = labelText;
  toggleBtn.setAttribute("aria-label", `${labelText} untuk Soal ${question.id}`);

  const keyHintEl = qs(card, '[data-ref="q-key-hint"]');
  keyHintEl.dataset.state = hasAnswered ? "open" : "closed";
  keyHintEl.textContent = `Kunci: (${question.finalAnswerKey}) ${question.finalAnswerLabel}`;

  const solutionBox = qs(card, '[data-ref="q-solution"]');
  solutionBox.dataset.state = isSolutionOpen ? "open" : "closed";
  qs(solutionBox, '[data-ref="q-solution-heading"]').textContent =
    `Langkah Penyelesaian Matematis Soal ${question.id}`;
  qs(solutionBox, '[data-ref="q-solution-steps"]').replaceChildren(
    ...buildSolutionSteps(question, templates.stepTemplate),
  );
  qs(solutionBox, '[data-ref="q-final-answer"]').textContent =
    `Jawaban yang Benar: (${question.finalAnswerKey}) ${question.finalAnswerLabel}`;

  if (isSolutionOpen) {
    renderMathInContainer(solutionBox);
  }

  return card;
}

/**
 * Merender keseluruhan Seksi Latihan Soal 9–12 beserta skor dan ringkasan akhir.
 * @param {HTMLElement} sectionEl
 * @param {{
 *   cardTemplate: HTMLTemplateElement,
 *   optionTemplate: HTMLTemplateElement,
 *   stepTemplate: HTMLTemplateElement
 * }} templates
 * @param {AppState} state
 */
export function renderPracticeSection(sectionEl, templates, state) {
  const score = evaluatePracticeScore(state.practiceAnswers);
  qs(sectionEl, '[data-ref="practice-score"]').textContent =
    `${score.correctCount} / ${score.totalCount}`;

  const listEl = qs(sectionEl, '[data-ref="practice-list"]');
  const cards = PRACTICE_QUESTIONS.map((q, idx) => buildPracticeCard(q, idx, state, templates));
  listEl.replaceChildren(...cards);

  const summaryEl = qs(sectionEl, '[data-ref="practice-summary"]');
  const isFinished = score.answeredCount === score.totalCount;
  summaryEl.dataset.state = isFinished ? "open" : "closed";
  qs(summaryEl, '[data-ref="summary-text"]').textContent =
    `Anda berhasil menjawab dengan skor ${score.correctCount} dari ${score.totalCount} (${score.percent}%).`;
}

import { computeInverseY } from "../core/hyperbola-math.js";
import { qs, qsInput, qsSvg, renderMathInContainer } from "./dom.js";
import { renderHyperbolaSvg } from "./hyperbola-svg.js";

/** @typedef {import("../core/app-state.js").AppState} AppState */

/**
 * Merender Seksi Lab Hiperbola Interaktif (slider, angka real-time, formula KaTeX, SVG).
 * @param {HTMLElement} labEl
 * @param {AppState} state
 */
export function renderLabSection(labEl, state) {
  const yVal = computeInverseY(state.k, state.xVal);
  const kInput = qsInput(labEl, '[data-ref="k-slider"]');
  const xInput = qsInput(labEl, '[data-ref="x-slider"]');

  kInput.value = String(state.k);
  kInput.setAttribute("aria-valuetext", `Konstanta k sama dengan ${state.k}`);
  kInput.style.setProperty("--slider-progress", `${((state.k - 4) / (24 - 4)) * 100}%`);

  xInput.value = String(state.xVal);
  xInput.setAttribute("aria-valuetext", `Waktu x sama dengan ${state.xVal} bulan`);
  xInput.style.setProperty("--slider-progress", `${((state.xVal - 1) / (12 - 1)) * 100}%`);

  qs(labEl, '[data-ref="k-badge"]').textContent = `k = ${state.k}`;
  qs(labEl, '[data-ref="x-badge"]').textContent = `x = ${state.xVal}`;
  qs(labEl, '[data-ref="y-value"]').textContent = `${yVal}`;
  qs(labEl, '[data-ref="product-value"]').textContent = (state.xVal * yVal).toFixed(1);

  const infoEl = qs(labEl, '[data-ref="lab-info-math"]');
  infoEl.textContent = `Ketika $x = ${state.xVal}$, maka $y = \\frac{k}{x} = \\frac{${state.k}}{${state.xVal}} = ${yVal}$. Hasil kali keduanya tetap ${state.k}.`;
  renderMathInContainer(infoEl);

  renderHyperbolaSvg(qsSvg(labEl, '[data-ref="hyperbola-svg"]'), state.k, state.xVal);
}

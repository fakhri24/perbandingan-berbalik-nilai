import {
  buildCurvePath,
  buildHyperbolaPresets,
  computeInverseY,
  generateHyperbolaPoints,
  projectPoint,
} from "../core/hyperbola-math.js";
import { createSvgEl } from "./dom.js";
import { buildCartesianAxes } from "./svg-axes.js";

const LAB_BOUNDS = Object.freeze({
  width: 520,
  height: 360,
  padding: { top: 30, right: 30, bottom: 50, left: 60 },
  maxX: 14,
  maxY: 14,
});

const GRID_TICKS = Object.freeze([0, 2, 4, 6, 8, 10, 12]);

/**
 * Merender grafik SVG Lab Hiperbola y = k / x secara vektor murni tanpa clipPath/pattern.
 * @param {SVGSVGElement} svgEl
 * @param {number} k
 * @param {number} xVal
 */
export function renderHyperbolaSvg(svgEl, k, xVal) {
  const { height, padding, maxX, maxY } = LAB_BOUNDS;
  const yVal = computeInverseY(k, xVal);
  const clampedY = Math.min(yVal, maxY);
  const activePt = projectPoint(xVal, clampedY, LAB_BOUNDS);
  const curvePath = buildCurvePath(generateHyperbolaPoints(k, 0.5, maxX, maxY), LAB_BOUNDS);

  const nodes = buildCartesianAxes(LAB_BOUNDS, {
    xTicks: GRID_TICKS,
    yTicks: GRID_TICKS,
    xLabel: "Waktu (x, bulan) →",
    yLabel: "↑ Banyak Pekerja (y)",
    xLabelAnchor: "end",
    yLabelOffsetX: 34,
  });

  if (curvePath) {
    nodes.push(
      createSvgEl("path", {
        d: curvePath,
        fill: "none",
        stroke: "#9ccfd8",
        "stroke-width": "3.5",
        "stroke-linecap": "round",
      }),
    );
  }

  nodes.push(
    createSvgEl("line", {
      x1: activePt.px,
      y1: height - padding.bottom,
      x2: activePt.px,
      y2: activePt.py,
      stroke: "#79c08a",
      "stroke-dasharray": "4,4",
      "stroke-width": "1.8",
    }),
    createSvgEl("line", {
      x1: padding.left,
      y1: activePt.py,
      x2: activePt.px,
      y2: activePt.py,
      stroke: "#79c08a",
      "stroke-dasharray": "4,4",
      "stroke-width": "1.8",
    }),
  );

  for (const preset of buildHyperbolaPresets(k)) {
    if (preset.y > maxY) continue;
    const pt = projectPoint(preset.x, preset.y, LAB_BOUNDS);
    const isSelected = Math.abs(xVal - preset.x) < 0.2;
    nodes.push(
      createSvgEl("circle", {
        cx: pt.px,
        cy: pt.py,
        r: isSelected ? "6" : "4.5",
        fill: isSelected ? "#79c08a" : "#faf4ed",
        stroke: isSelected ? "#ffffff" : "#9ccfd8",
        "stroke-width": "2",
      }),
      createSvgEl(
        "text",
        {
          x: pt.px + 8,
          y: pt.py - 8,
          fill: "#e0def4",
          "font-size": "11.5",
          "font-weight": "700",
        },
        `${preset.label} (${preset.x}, ${preset.y.toFixed(1)})`,
      ),
    );
  }

  nodes.push(
    createSvgEl("circle", {
      cx: activePt.px,
      cy: activePt.py,
      r: "7",
      fill: "#79c08a",
      stroke: "#ffffff",
      "stroke-width": "2.5",
    }),
  );

  svgEl.replaceChildren(...nodes);
}

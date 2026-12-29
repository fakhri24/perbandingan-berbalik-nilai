import {
  CAR_DISTANCE_KM,
  buildCarGraphPoints,
  buildCurvePath,
  generateHyperbolaPoints,
  projectPoint,
} from "../core/hyperbola-math.js";
import { createSvgEl } from "./dom.js";
import { buildCartesianAxes } from "./svg-axes.js";

/** @typedef {import("../core/hyperbola-math.js").CarGraphPoint} CarGraphPoint */
/** @typedef {import("../core/hyperbola-math.js").PlotBounds} PlotBounds */

const BASE_PADDING = Object.freeze({ top: 40, right: 35, bottom: 65, left: 65 });
const HOUR_TICKS = Object.freeze([0, 1, 2, 3, 4, 5, 6]);

/**
 * Menentukan warna dan jari-jari titik berdasarkan status target/aktif.
 * @param {CarGraphPoint} pt
 * @param {boolean} isActive
 */
function resolvePointStyle(pt, isActive) {
  if (pt.isQuestionTarget) {
    return { stroke: "#f6c177", fill: "#f6c177", labelFill: "#fde68a", radius: "7", width: "2.4" };
  }
  if (isActive) {
    return {
      stroke: "#79c08a",
      fill: "#79c08a",
      labelFill: "#cdebd4",
      radius: "6.5",
      width: "2.4",
    };
  }
  return { stroke: "#6e6a86", fill: "#9ccfd8", labelFill: "#e0def4", radius: "5", width: "1.6" };
}

/**
 * Membangun garis proyeksi dan penanda interaktif satu titik koordinat.
 * @param {CarGraphPoint} pt
 * @param {number} index
 * @param {PlotBounds} bounds
 * @param {boolean} isActive
 * @returns {SVGElement[]}
 */
function buildPointMarker(pt, index, bounds, isActive) {
  const { px, py } = projectPoint(pt.t, pt.v, bounds);
  const style = resolvePointStyle(pt, isActive);
  const dashWidth = isActive || pt.isQuestionTarget ? "1.8" : "1";
  const isRightSide = pt.t > 4;

  const group = createSvgEl("g", {
    "data-action": "select-car-point",
    "data-point-index": String(index),
    role: "button",
    tabindex: "0",
    "aria-label": `Titik ${pt.label}, kecepatan ${pt.v} km per jam`,
  });
  group.append(
    createSvgEl("circle", {
      cx: px,
      cy: py,
      r: "14",
      fill: "transparent",
      "data-ref": "point-hit",
    }),
    createSvgEl("circle", {
      cx: px,
      cy: py,
      r: style.radius,
      fill: style.fill,
      stroke: "#ffffff",
      "stroke-width": style.width,
    }),
    createSvgEl(
      "text",
      {
        x: px + (isRightSide ? -8 : 8),
        y: py - 9,
        fill: style.labelFill,
        "font-size": "10.5",
        "font-weight": "700",
        "text-anchor": isRightSide ? "end" : "start",
      },
      pt.label,
    ),
  );

  return [
    createSvgEl("line", {
      x1: px,
      y1: bounds.height - bounds.padding.bottom,
      x2: px,
      y2: py,
      stroke: style.stroke,
      "stroke-dasharray": "3,3",
      "stroke-width": dashWidth,
    }),
    createSvgEl("line", {
      x1: bounds.padding.left,
      y1: py,
      x2: px,
      y2: py,
      stroke: style.stroke,
      "stroke-dasharray": "3,3",
      "stroke-width": dashWidth,
    }),
    group,
  ];
}

/**
 * Merender grafik perjalanan mobil v * t = 60 km ke elemen SVG.
 * @param {SVGSVGElement} svgEl
 * @param {boolean} showTarget
 * @param {number | null} activeIndex
 */
export function renderCarGraphSvg(svgEl, showTarget, activeIndex) {
  const bounds = {
    width: 480,
    height: 370,
    padding: BASE_PADDING,
    maxX: 7,
    maxY: showTarget ? 100 : 75,
  };
  const speedTicks = showTarget ? [20, 40, 60, 80, 100] : [10, 20, 30, 40, 50, 60, 70];
  const points = buildCarGraphPoints(showTarget);
  const curvePath = buildCurvePath(
    generateHyperbolaPoints(CAR_DISTANCE_KM, 0.5, 6.7, bounds.maxY, 120),
    bounds,
  );

  const nodes = buildCartesianAxes(bounds, {
    xTicks: HOUR_TICKS,
    yTicks: speedTicks,
    xLabel: "Waktu Perjalanan (t, jam) →",
    yLabel: "↑ Kecepatan (v, km/jam)",
    xLabelAnchor: "middle",
    yLabelOffsetX: 14,
  });

  if (curvePath) {
    nodes.push(
      createSvgEl("path", {
        d: curvePath,
        fill: "none",
        stroke: "#9ccfd8",
        "stroke-width": "3.2",
        "stroke-linecap": "round",
      }),
    );
  }
  for (let i = 0; i < points.length; i += 1) {
    nodes.push(...buildPointMarker(points[i], i, bounds, activeIndex === i));
  }
  svgEl.replaceChildren(...nodes);
}

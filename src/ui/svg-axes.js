import { projectPoint } from "../core/hyperbola-math.js";
import { createSvgEl } from "./dom.js";

/** @typedef {import("../core/hyperbola-math.js").PlotBounds} PlotBounds */

/**
 * Membangun garis grid, angka ticks, serta sumbu X dan Y untuk grafik Kartesius kuadran I.
 * @param {PlotBounds} bounds
 * @param {{
 *   xTicks: readonly number[],
 *   yTicks: readonly number[],
 *   xLabel: string,
 *   yLabel: string,
 *   xLabelAnchor?: "middle" | "end",
 *   yLabelOffsetX?: number
 * }} config
 * @returns {SVGElement[]}
 */
export function buildCartesianAxes(bounds, config) {
  const { width, height, padding } = bounds;
  const graphWidth = width - padding.left - padding.right;
  /** @type {SVGElement[]} */
  const nodes = [];

  for (const val of config.xTicks) {
    const pt = projectPoint(val, 0, bounds);
    nodes.push(
      createSvgEl("line", {
        x1: pt.px,
        y1: padding.top,
        x2: pt.px,
        y2: height - padding.bottom,
        stroke: "#393552",
        "stroke-dasharray": "2,2",
        "stroke-width": "0.85",
      }),
      createSvgEl(
        "text",
        {
          x: pt.px,
          y: height - padding.bottom + 18,
          fill: "#b7b3d1",
          "font-size": "11",
          "text-anchor": "middle",
          "font-family": "monospace",
          "font-weight": "600",
        },
        String(val),
      ),
    );
  }

  for (const val of config.yTicks) {
    const pt = projectPoint(0, val, bounds);
    nodes.push(
      createSvgEl("line", {
        x1: padding.left,
        y1: pt.py,
        x2: width - padding.right,
        y2: pt.py,
        stroke: "#393552",
        "stroke-dasharray": "2,2",
        "stroke-width": "0.85",
      }),
      createSvgEl(
        "text",
        {
          x: padding.left - 10,
          y: pt.py + 4,
          fill: "#b7b3d1",
          "font-size": "10.5",
          "text-anchor": "end",
          "font-family": "monospace",
        },
        String(val),
      ),
    );
  }

  const xLabelX =
    config.xLabelAnchor === "middle" ? padding.left + graphWidth / 2 : width - padding.right;
  const xLabelY = config.xLabelAnchor === "middle" ? height - 14 : height - padding.bottom + 38;

  nodes.push(
    createSvgEl("line", {
      x1: padding.left,
      y1: height - padding.bottom,
      x2: width - padding.right + 14,
      y2: height - padding.bottom,
      stroke: "#e0def4",
      "stroke-width": "2",
    }),
    createSvgEl("line", {
      x1: padding.left,
      y1: height - padding.bottom,
      x2: padding.left,
      y2: padding.top - 14,
      stroke: "#e0def4",
      "stroke-width": "2",
    }),
    createSvgEl(
      "text",
      {
        x: xLabelX,
        y: xLabelY,
        fill: "#faf4ed",
        "font-size": "12",
        "font-weight": "600",
        "text-anchor": config.xLabelAnchor ?? "end",
      },
      config.xLabel,
    ),
    createSvgEl(
      "text",
      {
        x: padding.left - (config.yLabelOffsetX ?? 20),
        y: padding.top - 14,
        fill: "#faf4ed",
        "font-size": "12",
        "font-weight": "600",
        "text-anchor": "start",
      },
      config.yLabel,
    ),
  );

  return nodes;
}

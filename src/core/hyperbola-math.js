/**
 * @typedef {{ x: number, y: number }} Point2D
 * @typedef {{ label: string, x: number, y: number }} PresetPoint
 * @typedef {{
 *   t: number,
 *   v: number,
 *   label: string,
 *   isQuestionTarget: boolean
 * }} CarGraphPoint
 * @typedef {{
 *   width: number,
 *   height: number,
 *   padding: { top: number, right: number, bottom: number, left: number },
 *   maxX: number,
 *   maxY: number
 * }} PlotBounds
 */

export const HYPERBOLA_DEFAULTS = Object.freeze({
  k: 12,
  x: 3,
  minK: 4,
  maxK: 24,
  minX: 1,
  maxX: 12,
});

export const CAR_DISTANCE_KM = 60;

/**
 * Membatasi angka pada rentang aman dengan fallback bawaan.
 * @param {unknown} rawValue
 * @param {number} min
 * @param {number} max
 * @param {number} fallback
 * @returns {number}
 */
export function clampNumber(rawValue, min, max, fallback) {
  const numeric = typeof rawValue === "number" ? rawValue : Number(rawValue);
  if (!Number.isFinite(numeric)) return fallback;
  if (numeric < min) return min;
  if (numeric > max) return max;
  return numeric;
}

/**
 * Menghitung y = k / x dibulatkan 2 angka di belakang koma.
 * @param {number} k
 * @param {number} x
 * @returns {number}
 */
export function computeInverseY(k, x) {
  if (!Number.isFinite(k) || !Number.isFinite(x) || x <= 0) {
    throw new RangeError("Nilai x harus lebih besar dari nol.");
  }
  return Number((k / x).toFixed(2));
}

/**
 * Menghitung waktu tempuh (menit) untuk jarak tetap 60 km pada kecepatan v km/jam.
 * @param {number} speedKmh
 * @param {number} [distanceKm]
 * @returns {{ hours: number, minutes: number }}
 */
export function computeTravelTime(speedKmh, distanceKm = CAR_DISTANCE_KM) {
  const safeSpeed = clampNumber(speedKmh, 1, 500, 90);
  const hours = distanceKm / safeSpeed;
  const minutes = Number((hours * 60).toFixed(1));
  return { hours, minutes };
}

/**
 * Memetakan koordinat matematis (x, y) ke koordinat piksel SVG.
 * @param {number} x
 * @param {number} y
 * @param {PlotBounds} bounds
 * @returns {{ px: number, py: number }}
 */
export function projectPoint(x, y, bounds) {
  const plotW = bounds.width - bounds.padding.left - bounds.padding.right;
  const plotH = bounds.height - bounds.padding.top - bounds.padding.bottom;
  const px = bounds.padding.left + (x / bounds.maxX) * plotW;
  const py = bounds.height - bounds.padding.bottom - (y / bounds.maxY) * plotH;
  return {
    px: Number(px.toFixed(2)),
    py: Number(py.toFixed(2)),
  };
}

/**
 * Membangkitkan daftar titik kurva hiperbola y = k / x yang terpotong rapi di dalam kotak grafik.
 * Menghindari kebutuhan clipPath SVG agar tetap tajam saat cetak PDF.
 * @param {number} k
 * @param {number} xStartMin
 * @param {number} xEnd
 * @param {number} maxY
 * @param {number} [steps]
 * @returns {Point2D[]}
 */
export function generateHyperbolaPoints(k, xStartMin, xEnd, maxY, steps = 110) {
  const safeK = Math.max(0.1, k);
  const clampedStart = Math.max(xStartMin, safeK / maxY);
  if (clampedStart >= xEnd) return [];

  /** @type {Point2D[]} */
  const points = [];
  for (let i = 0; i <= steps; i += 1) {
    const x = clampedStart + (i / steps) * (xEnd - clampedStart);
    const y = safeK / x;
    if (y <= maxY) {
      points.push({ x, y });
    }
  }
  return points;
}

/**
 * Mengubah daftar titik matematis menjadi string path SVG ("M ... L ...").
 * @param {readonly Point2D[]} points
 * @param {PlotBounds} bounds
 * @returns {string}
 */
export function buildCurvePath(points, bounds) {
  if (points.length === 0) return "";
  const segments = points.map((pt) => {
    const { px, py } = projectPoint(pt.x, pt.y, bounds);
    return `${px},${py}`;
  });
  return `M ${segments.join(" L ")}`;
}

/**
 * Menghasilkan 3 titik acuan A(3), B(6), C(12) untuk Lab Hiperbola.
 * @param {number} k
 * @returns {PresetPoint[]}
 */
export function buildHyperbolaPresets(k) {
  return [
    { label: "A", x: 3, y: Number((k / 3).toFixed(1)) },
    { label: "B", x: 6, y: Number((k / 6).toFixed(1)) },
    { label: "C", x: 12, y: Number((k / 12).toFixed(1)) },
  ];
}

/**
 * Menghasilkan titik-titik acuan untuk grafik Contoh Soal 6 (v * t = 60 km).
 * @param {boolean} includeTarget
 * @returns {CarGraphPoint[]}
 */
export function buildCarGraphPoints(includeTarget) {
  /** @type {CarGraphPoint[]} */
  const basePoints = [
    { t: 1, v: 60, label: "(1, 60)", isQuestionTarget: false },
    { t: 2, v: 30, label: "(2, 30)", isQuestionTarget: false },
    { t: 3, v: 20, label: "(3, 20)", isQuestionTarget: false },
    { t: 4, v: 15, label: "(4, 15)", isQuestionTarget: false },
    { t: 5, v: 12, label: "(5, 12)", isQuestionTarget: false },
    { t: 6, v: 10, label: "(6, 10)", isQuestionTarget: false },
  ];

  if (!includeTarget) return basePoints;
  return [...basePoints, { t: 2 / 3, v: 90, label: "(2/3 jam, 90)", isQuestionTarget: true }];
}

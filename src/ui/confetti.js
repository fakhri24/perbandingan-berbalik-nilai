const CONFETTI_COLORS = ["#286983", "#28663a", "#d7827e", "#ea9d34", "#907aa9", "#56949f"];

/**
 * @typedef {{
 *   x: number,
 *   y: number,
 *   vx: number,
 *   vy: number,
 *   size: number,
 *   color: string,
 *   angle: number,
 *   spin: number,
 *   life: number
 * }} ConfettiPiece
 */

/**
 * Membuat partikel konfeti acak dari bagian bawah layar.
 * @param {number} width
 * @param {number} height
 * @param {number} count
 * @returns {ConfettiPiece[]}
 */
function createPieces(width, height, count) {
  /** @type {ConfettiPiece[]} */
  const pieces = [];
  for (let i = 0; i < count; i += 1) {
    pieces.push({
      x: width * (0.25 + Math.random() * 0.5),
      y: height * 0.78,
      vx: (Math.random() - 0.5) * 9,
      vy: -(6 + Math.random() * 7),
      size: 6 + Math.random() * 5,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.25,
      life: 1,
    });
  }
  return pieces;
}

/**
 * Memutar selebrasi konfeti ringan tanpa dependensi eksternal.
 * Menghormati preferensi prefers-reduced-motion pengguna.
 */
export function launchConfetti() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = document.createElement("canvas");
  canvas.dataset.ui = "confetti-canvas";
  canvas.setAttribute("aria-hidden", "true");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.append(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    return;
  }

  const pieces = createPieces(canvas.width, canvas.height, 42);

  function frame() {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let activeCount = 0;

    for (const p of pieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.28;
      p.angle += p.spin;
      p.life -= 0.018;
      if (p.life <= 0) continue;

      activeCount += 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      ctx.restore();
    }

    if (activeCount > 0) {
      window.requestAnimationFrame(frame);
    } else {
      canvas.remove();
    }
  }

  window.requestAnimationFrame(frame);
}

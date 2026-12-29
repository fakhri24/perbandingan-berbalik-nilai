import { sanitizeTheme } from "../core/app-state.js";

const THEME_STORAGE_KEY = "pbn-theme-v2";

/**
 * Membaca preferensi tema tersimpan dari localStorage dengan fallback aman.
 * @returns {"light" | "dark"}
 */
export function loadStoredTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved) return sanitizeTheme(saved);
  } catch {
    return "light";
  }
  return "light";
}

/**
 * Menerapkan tema ke elemen root dokumen dan menyimpannya ke localStorage.
 * @param {"light" | "dark"} theme
 * @param {HTMLElement} toggleButton
 */
export function applyTheme(theme, toggleButton) {
  const safeTheme = sanitizeTheme(theme);
  document.documentElement.dataset.theme = safeTheme;
  toggleButton.setAttribute("aria-pressed", String(safeTheme === "dark"));
  toggleButton.dataset.state = safeTheme;
  const label = safeTheme === "dark" ? "Tema Terang" : "Tema Gelap";
  toggleButton.setAttribute("aria-label", `Ubah ke ${label}`);
  const textEl = toggleButton.querySelector('[data-ref="theme-label"]');
  if (textEl instanceof HTMLElement) {
    textEl.textContent = safeTheme === "dark" ? "Terang" : "Gelap";
  }
  try {
    localStorage.setItem(THEME_STORAGE_KEY, safeTheme);
  } catch {
    // Abaikan jika penyimpanan lokal diblokir peramban.
  }
}

/**
 * Membalik tema saat ini antara light dan dark.
 * @param {HTMLElement} toggleButton
 */
export function toggleTheme(toggleButton) {
  const current = sanitizeTheme(document.documentElement.dataset.theme);
  applyTheme(current === "dark" ? "light" : "dark", toggleButton);
}

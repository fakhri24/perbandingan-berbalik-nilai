import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const SCREENSHOT_DIR = path.resolve(import.meta.dirname, "../../test-results/audit-screenshots");

test.describe("Paritas Penuh & Aksesibilitas — Perbandingan Berbalik Nilai", () => {
  test("alur lengkap tab, lab hiperbola, contoh soal 6, latihan 9-12, mode guru, LKPD, & tema", async ({
    page,
  }) => {
    /** @type {string[]} */
    const consoleErrors = [];
    /** @type {string[]} */
    const pageErrors = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => {
      pageErrors.push(err.message);
    });

    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });

    // 1. Audit awal Desktop Light
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Perbandingan Berbalik Nilai",
    );
    const lightAxe = await new AxeBuilder({ page }).analyze();
    expect(lightAxe.violations).toEqual([]);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "new-desktop-light.png"),
      fullPage: true,
      animations: "disabled",
    });

    // 2. Navigasi Tab
    await page.locator('[data-action="select-tab"][data-tab="lab"]').first().click();
    await expect(page.locator('[data-section="teori"]')).toBeHidden();
    await expect(page.locator('[data-section="lab"]')).toBeVisible();
    await page.locator('[data-action="select-tab"][data-tab="all"]').first().click();
    await expect(page.locator('[data-section="teori"]')).toBeVisible();

    // 3. Lab Hiperbola Interaktif
    await page.locator('[data-ref="k-slider"]').fill("20");
    await page.locator('[data-ref="x-slider"]').fill("4");
    await expect(page.locator('[data-ref="y-value"]')).toHaveText("5");
    await expect(page.locator('[data-ref="product-value"]')).toHaveText("20.0");
    await page.locator('[data-action="reset-lab"]').click();
    await expect(page.locator('[data-ref="y-value"]')).toHaveText("4");

    // 4. Contoh Soal 6 + Grafik Mobil + Kalkulator
    await page
      .locator('[data-action="select-car-point"][data-point-index="1"] [data-ref="point-hit"]')
      .click();
    await expect(page.locator('[data-ref="car-tooltip"]')).toContainText("v = 30 km/jam");
    await page.locator('[data-action="answer-example"][data-option-key="GG"]').click();
    await expect(page.locator('[data-ref="example-solution"]')).toBeVisible();
    await expect(page.locator('[data-action="toggle-car-target"]')).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await page.locator('[data-ref="speed-input"]').fill("120");
    await expect(page.locator('[data-ref="speed-output"]')).toHaveText("30 menit");

    // 5. Latihan Soal 9-12 + Mode Guru
    await page.locator('[data-action="toggle-teacher-mode"]').click();
    await expect(page.locator('[data-ref="teacher-bar"]')).toBeVisible();
    await page.locator('[data-action="toggle-force-solutions"]').click();
    await expect(page.locator('[data-ref="q-solution"]').first()).toBeVisible();
    await page.locator('[data-action="toggle-force-solutions"]').click();

    await page
      .locator('[data-action="answer-practice"][data-question-id="9"][data-option-key="UUUU"]')
      .click();
    await page
      .locator('[data-action="answer-practice"][data-question-id="10"][data-option-key="YYYY"]')
      .click();
    await page
      .locator('[data-action="answer-practice"][data-question-id="11"][data-option-key="BBBBB"]')
      .click();
    await page
      .locator('[data-action="answer-practice"][data-question-id="12"][data-option-key="IIIII"]')
      .click();

    await expect(page.locator('[data-ref="practice-score"]')).toHaveText("4 / 4");
    await expect(page.locator('[data-ref="practice-summary"]')).toBeVisible();
    await expect(page.locator('[data-ref="summary-text"]')).toContainText("100%");

    // 6. Dialog Cetak LKPD
    await page.locator('[data-action="open-worksheet"]').click();
    const dialog = page.locator('[data-ui="worksheet-dialog"]');
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveCSS("opacity", "1");
    const modalAxe = await new AxeBuilder({ page }).analyze();
    expect(modalAxe.violations).toEqual([]);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "new-modal-lkpd.png"),
      animations: "disabled",
    });
    await dialog.getByRole("button", { name: "Tutup" }).click();
    await expect(dialog).toBeHidden();

    // 7. Tema Gelap (Rosé Pine Dark)
    await page.locator('[data-action="toggle-theme"]').click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.locator('.choice-btn[data-state="idle"]').first()).toHaveCSS(
      "background-color",
      "rgb(31, 29, 46)",
    );
    const darkAxe = await new AxeBuilder({ page }).analyze();
    expect(darkAxe.violations).toEqual([]);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "new-desktop-dark.png"),
      fullPage: true,
      animations: "disabled",
    });

    // 8. Audit Mobile Light
    await page.locator('[data-action="toggle-theme"]').click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(page.locator('.choice-btn[data-state="idle"]').first()).toHaveCSS(
      "background-color",
      "rgb(255, 250, 243)",
    );
    await page.setViewportSize({ width: 390, height: 844 });
    const mobileAxe = await new AxeBuilder({ page }).analyze();
    expect(mobileAxe.violations).toEqual([]);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "new-mobile-light.png"),
      fullPage: true,
      animations: "disabled",
    });

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});

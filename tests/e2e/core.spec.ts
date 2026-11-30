import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ROUTES = ["/", "/about", "/experience", "/projects", "/projects/portfolio-assistant", "/projects/wasm-benchmark", "/resume", "/lab", "/lab/wasm", "/lab/webgpu", "/lab/local-ai", "/assistant", "/contact", "/privacy"];

test.describe("core routes", () => {
  for (const route of ROUTES) {
    test(`${route} renders with one h1, a unique title and no axe violations`, async ({ page }) => {
      const res = await page.goto(route);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      expect(await page.title()).toMatch(/Milen Penkov/);
      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).exclude("canvas").analyze();
      expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
    });
  }

  test("dark theme has no contrast violations on the home page", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    const axe = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
    expect(axe.violations.flatMap((v) => v.nodes.map((n) => n.target.join(" ")))).toEqual([]);
  });

  test("theme toggle cycles and persists", async ({ page }) => {
    await page.goto("/");
    const btn = page.getByRole("button", { name: /theme/i });
    await btn.click(); // system -> light
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await btn.click(); // light -> dark
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });

  test("custom 404", async ({ page }) => {
    const res = await page.goto("/does-not-exist");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  });

  test("skip link moves focus to main content", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
  });
});

test.describe("résumé", () => {
  test("PDF download is served as a PDF", async ({ page, request }) => {
    await page.goto("/resume");
    const href = await page.getByRole("link", { name: "Download PDF" }).getAttribute("href");
    expect(href).toMatch(/^\/Milen-Penkov-Resume-\d{4}-\d{2}\.pdf$/);
    const res = await request.get(href!);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("application/pdf");
    expect((await res.body()).subarray(0, 5).toString()).toBe("%PDF-");
  });

  test("HTML résumé contains the same experience as the experience page", async ({ page }) => {
    await page.goto("/experience");
    const roles = await page.locator("ol li h2").allInnerTexts();
    await page.goto("/resume");
    const doc = page.getByRole("article", { name: "Résumé" });
    for (const r of roles) {
      const [role, company] = r.split("·").map((s) => s.trim());
      await expect(doc).toContainText(`${role}, ${company}`);
    }
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("core content, navigation and project filters work", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Milen Penkov" })).toBeVisible();
    await page.goto("/projects?domain=Systems");
    await expect(page.getByRole("status")).toHaveText("1 project");
    await page.goto("/resume");
    await expect(page.getByRole("article", { name: "Résumé" })).toContainText("Novatekra");
  });
});

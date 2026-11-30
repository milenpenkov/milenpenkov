import { expect, test } from "@playwright/test";

const ROUTES = ["/", "/about", "/experience", "/projects", "/projects/portfolio-assistant", "/resume", "/lab", "/lab/wasm", "/lab/webgpu", "/assistant", "/contact"];

test.describe("320px viewport", () => {
  test.use({ viewport: { width: 320, height: 640 } });
  for (const route of ROUTES) {
    test(`${route} has no horizontal page scroll`, async ({ page }) => {
      await page.goto(route);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test("mobile menu opens and navigates", async ({ page }) => {
    await page.goto("/");
    await page.locator("header summary").click();
    await page.getByRole("navigation", { name: "Mobile" }).getByRole("link", { name: "Experience" }).click();
    await expect(page).toHaveURL(/\/experience$/);
  });
});

import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("adding concerns works without the secure-context UUID API", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(crypto, "randomUUID", { value: undefined });
  });
  await page.goto("/");
  await page.locator(".slot").first().click();
  await page
    .getByLabel("What needs your attention?")
    .fill("boss meeting about changing rules");
  await page.getByRole("slider", { name: "Urgency" }).fill("7");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(page.locator(".slot").first()).toContainText(
    "boss meeting about changing rules",
  );
  await expect(page.locator(".slot").first()).toContainText("Urgency 7");
  await expect(page.locator(".section-heading")).toContainText(
    "1 / 8 occupied",
  );
  await page.locator(".slot").nth(1).click();
  await page.getByLabel("What needs your attention?").fill("Another concern");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.locator(".section-heading")).toContainText(
    "2 / 8 occupied",
  );
});

test("eight concerns, editable priority, separate outcomes and keyboard journey", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: /Add your first concern/ }),
  ).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to daily board" }),
  ).toBeFocused();
  await page.getByRole("button", { name: /Add your first concern/ }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("What needs your attention?")).toBeFocused();
  await page
    .getByLabel("What needs your attention?")
    .fill("A conversation with my subordinate");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("slider", { name: "Urgency" })).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await page.getByRole("button", { name: "Save", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".slot").first()).toContainText("Urgency 7");
  await expect(page.locator(".slot").first()).toContainText(
    "Outcome: unanswered",
  );
  for (let i = 1; i < 8; i++) {
    await page.locator(".slot").nth(i).click();
    await page
      .getByLabel("What needs your attention?")
      .fill(`Concern ${i + 1}`);
    await page.getByRole("button", { name: "Save", exact: true }).click();
  }
  await expect(page.locator(".slot")).toHaveCount(8);
  await expect(page.locator(".capacity")).toContainText(
    "All eight positions are filled",
  );
  await expect(page.locator(".quick-reference li")).toHaveCount(8);
  await page.locator(".slot").first().click();
  await page.getByLabel("What needs your attention?").fill("A clearer concern");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.locator(".quick-reference")).toContainText(
    "A clearer concern",
  );
  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations).toEqual([]);
  expect(errors).toEqual([]);
  await page.reload();
  await expect(page.locator(".section-heading")).toContainText(
    "8 / 8 occupied",
  );
  await expect(page.locator(".slot").first()).toContainText(
    "A clearer concern",
  );
});

for (const width of [320, 768, 1024, 1440]) {
  test(`layout at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.locator(".slot").first().click();
    await page
      .getByLabel("What needs your attention?")
      .fill("A long concern ".repeat(35));
    await page.getByRole("button", { name: "Save", exact: true }).click();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await expect(page.locator(".slot").first()).toBeVisible();
    await page.screenshot({
      path: `test-results/layout-${width}.png`,
      fullPage: true,
    });
  });
}

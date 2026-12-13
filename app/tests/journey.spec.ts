import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("Save then Suggest selects a persistent indented action for each of eight concerns", async ({
  page,
}) => {
  await page.setViewportSize({ width: 412, height: 915 });
  await page.goto("/");
  for (let i = 0; i < 8; i++) {
    await page.locator(".slot").nth(i).click();
    await expect(
      page.getByRole("button", { name: "Suggest", exact: true }),
    ).toBeDisabled();
    await page
      .getByLabel("What needs your attention?")
      .fill(
        i === 0
          ? "boss meeting about changing rules"
          : `My subordinate concern ${i + 1}`,
      );
    await page.getByRole("slider", { name: "Urgency" }).fill("7");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.locator(".suggestion-option")).toHaveCount(0);
    await page.getByRole("button", { name: "Suggest", exact: true }).click();
    await expect(page.locator(".suggestion-option")).toHaveCount(2);
    await page.locator(".suggestion-option").first().click();
    await expect(
      page.locator(".quick-reference li").nth(i).locator(".overview-action"),
    ).not.toContainText("No action selected");
  }
  await expect(
    page.getByText("Your board is ready.", { exact: true }),
  ).toBeVisible();
  await page
    .locator(".quick-reference")
    .screenshot({ path: "test-results/overview-phone.png" });
  await expect(page.locator(".quick-reference li")).toHaveCount(8);
  await expect(page.locator(".quick-reference .overview-action")).toHaveCount(
    8,
  );
  const action = await page
    .locator(".quick-reference li")
    .first()
    .locator(".overview-action")
    .textContent();
  await page.reload();
  await expect(
    page.locator(".quick-reference li").first().locator(".overview-action"),
  ).toHaveText(action!);
  await page.locator(".slot").first().click();
  await expect(page.locator(".suggestion-option")).toHaveCount(2);
  const pair = await page.locator(".suggestion-option>span").allTextContents();
  const chosen = await page.locator(".chosen-action").textContent();
  await page.getByRole("button", { name: "Show other suggestions" }).click();
  expect(
    await page.locator(".suggestion-option>span").allTextContents(),
  ).not.toEqual(pair);
  await expect(page.locator(".chosen-action")).toHaveText(chosen!);
  await page
    .getByLabel("What needs your attention?")
    .fill("updated concern wording");
  await expect(
    page.getByRole("button", { name: "Suggest", exact: true }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.locator(".chosen-action")).toHaveText(chosen!);
  const a11y = await new AxeBuilder({ page }).analyze();
  expect(a11y.violations).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: "test-results/save-suggest-phone.png",
    fullPage: true,
  });
});

test("archiving frees a block but keeps its chosen action and outcome in read-only history", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".slot").first().click();
  await page
    .getByLabel("What needs your attention?")
    .fill("A concern to keep in history");
  await page.getByRole("slider").fill("7");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.getByRole("button", { name: "Suggest", exact: true }).click();
  const action = await page
    .locator(".suggestion-option>span")
    .first()
    .textContent();
  await page.locator(".suggestion-option").first().click();
  await page.getByText("Review outcome: unanswered", { exact: true }).click();
  await page.getByLabel("Outcome", { exact: true }).selectOption("unresolved");
  await page
    .getByLabel("Outcome note (optional)")
    .fill("Tried once, still needs work");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Archive this concern" }).click();
  await expect(page.locator(".section-heading")).toContainText(
    "0 / 8 occupied",
  );
  await page.locator(".slot").first().click();
  await page
    .getByLabel("What needs your attention?")
    .fill("Replacement in block one");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.getByRole("link", { name: "Archive / 30-day history" }).click();
  await expect(
    page.getByRole("heading", { name: "30-day history", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".history-calendar button")).toHaveCount(30);
  const archived = page
    .locator(".history-entries li")
    .filter({ hasText: "A concern to keep in history" });
  await expect(archived).toContainText(action!);
  await expect(archived).toContainText(
    "Outcome: unresolved · Manually archived",
  );
  await expect(archived).toContainText("Tried once, still needs work");
  await expect(page.getByRole("textbox")).toHaveCount(0);
  await expect(page.locator(".history-entries li")).toHaveCount(2);
  await page.reload();
  await page.getByRole("link", { name: "Archive / 30-day history" }).click();
  await expect(page.locator(".history-entries li")).toHaveCount(2);
});

test("existing version-one phone data migrates without losing text, urgency or identity", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("focus8.board.v1"))
      localStorage.setItem(
        "focus8.board.v1",
        JSON.stringify({
          version: 1,
          board: [
            {
              id: "old-phone-concern",
              text: "My existing boss meeting",
              score: 7,
              outcome: "unanswered",
            },
            ...Array(7).fill(null),
          ],
        }),
      );
  });
  await page.goto("/");
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(page.locator(".slot").first()).toContainText(
    "My existing boss meeting",
  );
  await expect(page.locator(".slot").first()).toContainText("Urgency 7");
  await page.locator(".slot").first().click();
  await page.getByRole("button", { name: "Suggest", exact: true }).click();
  await page.locator(".suggestion-option").first().click();
  const stored = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("focus8.app.v2")!),
  );
  expect(stored.version).toBe(2);
  expect(stored.current.board[0].id).toBe("old-phone-concern");
  expect(stored.current.board[0].suggestions).toHaveLength(2);
  await page.reload();
  await expect(
    page.locator(".quick-reference .overview-action").first(),
  ).not.toContainText("No action selected");
});

test("crossing midnight archives once, preserves action and exposes the previous day", async ({
  page,
}) => {
  await page.clock.install({ time: new Date(2026, 11, 13, 23, 59, 50) });
  await page.goto("/");
  await page.locator(".slot").first().click();
  await page
    .getByLabel("What needs your attention?")
    .fill("Carry this concern forward");
  await page.getByRole("slider").fill("7");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.getByRole("button", { name: "Suggest", exact: true }).click();
  await page.locator(".suggestion-option").first().click();
  const action = await page.locator(".chosen-action").textContent();
  await page.getByText("Review outcome: unanswered", { exact: true }).click();
  await page.getByLabel("Outcome", { exact: true }).selectOption("unresolved");
  await page
    .getByLabel("Outcome note (optional)")
    .fill("The first attempt did not work");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.clock.runFor(20000);
  await expect(page.getByLabel("Outcome", { exact: true })).toHaveValue(
    "unanswered",
  );
  await expect(page.getByLabel("Outcome note (optional)")).toHaveValue("");
  await expect(page.locator(".section-heading")).toContainText(
    "1 / 8 occupied",
  );
  await expect(page.locator(".chosen-action")).toHaveText(action!);
  const stored = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("focus8.app.v2")!),
  );
  expect(stored.history).toHaveLength(1);
  expect(stored.history[0].board[0].outcome).toBe("unresolved");
  expect(stored.history[0].board[0].note).toBe(
    "The first attempt did not work",
  );
  expect(stored.current.board[0].previous.date).toBe("2026-12-13");
  await page.reload();
  const again = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("focus8.app.v2")!),
  );
  expect(again.history).toHaveLength(1);
  expect(again.current.board.filter(Boolean)).toHaveLength(1);
  await page.getByRole("link", { name: "Archive / 30-day history" }).click();
  await page
    .getByRole("button", { name: /Sun, Dec 13|Sun, 13 Dec|Dec 13/ })
    .first()
    .click();
  await expect(page.locator(".history-day")).toContainText(
    "Carry this concern forward",
  );
});

test("an older open tab cannot overwrite the migrated board and actions", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (
      !localStorage.getItem("focus8.app.v2") &&
      !localStorage.getItem("focus8.board.v1")
    )
      localStorage.setItem(
        "focus8.board.v1",
        JSON.stringify({
          version: 1,
          board: [
            {
              id: "original",
              text: "Original concern",
              score: 7,
              outcome: "unanswered",
            },
            ...Array(7).fill(null),
          ],
        }),
      );
  });
  await page.goto("/");
  await page.locator(".slot").first().click();
  await page.getByRole("button", { name: "Suggest", exact: true }).click();
  await page.locator(".suggestion-option").first().click();
  const action = await page.locator(".chosen-action").textContent();
  await page.evaluate(() =>
    localStorage.setItem(
      "focus8.board.v1",
      JSON.stringify({
        version: 1,
        board: [
          {
            id: "original",
            text: "Stale text from old app",
            score: 2,
            outcome: "unanswered",
          },
          ...Array(7).fill(null),
        ],
      }),
    ),
  );
  await page.reload();
  await expect(page.locator(".slot").first()).toContainText("Original concern");
  await page.locator(".slot").first().click();
  await expect(page.locator(".chosen-action")).toHaveText(action!);
});

test("duplicate daily identities are kept untouched for recovery", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".slot").first().click();
  await page
    .getByLabel("What needs your attention?")
    .fill("Duplicate safety check");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  const invalid = await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("focus8.app.v2")!);
    data.current.board[1] = data.current.board[0];
    const raw = JSON.stringify(data);
    localStorage.setItem("focus8.app.v2", raw);
    return raw;
  });
  await page.reload();
  await expect(page.getByRole("alert")).toContainText(
    "Saved data could not be read",
  );
  expect(await page.evaluate(() => localStorage.getItem("focus8.app.v2"))).toBe(
    invalid,
  );
});

test("custom actions survive alternatives and trimmed concern saving enables Suggest", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".slot").first().click();
  await page
    .getByLabel("What needs your attention?")
    .fill("  A concern with no keyword match  ");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Suggest", exact: true }),
  ).toBeEnabled();
  await page
    .getByLabel("Or write your own action")
    .fill("Ask one clear question after the meeting");
  await page.getByRole("button", { name: "Use my action" }).click();
  await page.getByRole("button", { name: "Suggest", exact: true }).click();
  await expect(page.locator(".suggestion-option")).toHaveCount(2);
  await page.getByRole("button", { name: "Show other suggestions" }).click();
  await expect(page.locator(".chosen-action")).toContainText(
    "Ask one clear question after the meeting",
  );
  await expect(page.locator(".slot").first()).toContainText(
    "Outcome: unanswered",
  );
  await page.reload();
  await expect(
    page.locator(".quick-reference .overview-action").first(),
  ).toContainText("Ask one clear question after the meeting");
});

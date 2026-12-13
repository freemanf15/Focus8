import { test, expect } from "@playwright/test";
const key = "focus8.board.v1";

test("saving failure is visible and the session stays usable", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Storage full", "QuotaExceededError");
    };
  });
  await page.goto("/");
  await page.locator(".slot").first().click();
  await page
    .getByLabel("What needs your attention?")
    .fill("Keep this session available");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.locator(".storage-warning")).toContainText(
    "Changes are not being saved",
  );
  await expect(page.locator(".slot").first()).toContainText(
    "Keep this session available",
  );
});

test("unreadable data is not overwritten and can be backed up before a confirmed reset", async ({
  page,
}) => {
  await page.addInitScript(
    ({ key }) => {
      if (!localStorage.getItem(key))
        localStorage.setItem(key, "{unreadable original");
    },
    { key },
  );
  await page.goto("/");
  await expect(page.getByRole("alert")).toContainText(
    "Saved data could not be read",
  );
  const download = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Download saved-data backup" })
    .click();
  expect((await download).suggestedFilename()).toBe(
    "focus8-unreadable-backup.json",
  );
  await page.locator(".slot").first().click();
  await page
    .getByLabel("What needs your attention?")
    .fill("Do not overwrite my old data");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  expect(await page.evaluate((key) => localStorage.getItem(key), key)).toBe(
    "{unreadable original",
  );
  await page
    .getByText("Storage and field-test details", { exact: true })
    .click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Delete all my data" }).click();
  await expect(page.getByRole("alert")).toHaveCount(0);
  expect(
    await page.evaluate((key) => localStorage.getItem(key), key),
  ).toBeNull();
  await expect(page.locator(".section-heading")).toContainText(
    "0 / 8 occupied",
  );
});

test("delete can be cancelled and confirmed deletion survives reload", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".slot").first().click();
  await page.getByLabel("What needs your attention?").fill("My saved concern");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page
    .getByText("Storage and field-test details", { exact: true })
    .click();
  page.once("dialog", (dialog) => dialog.dismiss());
  await page.getByRole("button", { name: "Delete all my data" }).click();
  await expect(page.locator(".section-heading")).toContainText(
    "1 / 8 occupied",
  );
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Delete all my data" }).click();
  await page.reload();
  await expect(page.locator(".section-heading")).toContainText(
    "0 / 8 occupied",
  );
  expect(
    await page.evaluate((key) => localStorage.getItem(key), key),
  ).toBeNull();
});

test("unknown versions and duplicate identities are treated as unreadable", async ({
  page,
}) => {
  await page.addInitScript(
    ({ key }) => {
      localStorage.setItem(
        key,
        JSON.stringify({ version: 99, board: Array(8).fill(null) }),
      );
    },
    { key },
  );
  await page.goto("/");
  await expect(page.getByRole("alert")).toContainText(
    "Saved data could not be read",
  );
  expect(
    await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)!).version,
      key,
    ),
  ).toBe(99);
});

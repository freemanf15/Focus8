import { test, expect } from "@playwright/test";

test("GitHub Pages build installs an offline cache, reopens and saves without a network", async ({
  page,
  context,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("./");
  await expect(
    page.getByText("Ready for offline use on this device.", { exact: true }),
  ).toBeVisible({ timeout: 20000 });
  const manifest = await page.evaluate(async () => {
    const link = document.querySelector<HTMLLinkElement>("link[rel=manifest]")!;
    return (await fetch(link.href)).json();
  });
  expect(manifest.start_url).toBe("/Focus8/");
  expect(manifest.scope).toBe("/Focus8/");
  expect(manifest.display).toBe("standalone");
  expect(manifest.icons).toHaveLength(3);
  await page.locator(".slot").first().click();
  await page.getByLabel("What needs your attention?").fill("Phone field test");
  await page.getByRole("slider").fill("7");
  await page.getByRole("button", { name: "Add to my board" }).click();
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  await page.close();
  const reopened = await context.newPage();
  await reopened.goto("http://127.0.0.1:4173/Focus8/");
  await expect(reopened.locator(".slot").first()).toContainText(
    "Phone field test",
  );
  await expect(reopened.locator(".slot").first()).toContainText("Urgency 7");
  await expect(
    reopened.getByText("Ready for offline use on this device.", {
      exact: true,
    }),
  ).toBeVisible();
  const fabric = await reopened.evaluate(async () => {
    const response = await fetch("/Focus8/textures/black-tailoring-satin.png");
    return { ok: response.ok, bytes: (await response.blob()).size };
  });
  expect(fabric.ok).toBe(true);
  expect(fabric.bytes).toBeGreaterThan(100000);
  await reopened.locator(".slot").first().click();
  await reopened
    .getByLabel("What needs your attention?")
    .fill("Edited while offline");
  await reopened.getByRole("button", { name: "Save changes" }).click();
  await reopened.reload();
  await expect(reopened.locator(".slot").first()).toContainText(
    "Edited while offline",
  );
  await expect(
    reopened.getByRole("link", { name: "focus8 home" }),
  ).toHaveAttribute("href", "/Focus8/");
  expect(errors).toEqual([]);
  await context.setOffline(false);
});

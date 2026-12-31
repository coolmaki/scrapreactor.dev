import { expect, test } from "./fixtures";

test("navigates between site pages and loads Fit only when opened", async ({ page }) => {
  const fitRequests: string[] = [];
  page.on("request", (request) => {
    if (
      /\/(?:src\/modules\/fit\/FitPage\.tsx|assets\/FitPage-[^/]+\.js)(?:\?|$)/.test(request.url())
    ) {
      fitRequests.push(request.url());
    }
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("scrapreactor");
  expect(fitRequests).toHaveLength(0);

  await page.getByRole("link", { name: "[enter]" }).click();
  await expect(page).toHaveURL(/\/tools$/);
  await expect(page.getByRole("heading", { name: "Tools", level: 1 })).toBeVisible();
  expect(fitRequests).toHaveLength(0);

  await page.getByRole("link", { name: /Fit Gym progress tracker/ }).click();
  await expect(page).toHaveURL(/\/fit$/);
  await expect(page.getByRole("heading", { name: "Fit", level: 1 })).toBeVisible();
  expect(fitRequests).toHaveLength(1);

  await page.goBack();
  await expect(page.getByRole("heading", { name: "Tools", level: 1 })).toBeVisible();
  await page.goForward();
  await expect(page.getByRole("heading", { name: "Fit", level: 1 })).toBeVisible();
  expect(fitRequests).toHaveLength(1);
});

test("catalog keeps pinned and recent tools above search", async ({ page }) => {
  await page.goto("/tools");
  await expect(page.locator(".catalog-section h2")).toHaveText(["Pinned", "Recent", "All tools"]);
  const pinned = page.getByRole("region", { name: "Pinned" });
  const recent = page.getByRole("region", { name: "Recent" });
  const catalog = page.getByRole("region", { name: "All tools" });
  await expect(pinned).toContainText("Nothing pinned yet");
  await expect(recent).toContainText("Open a tool");

  await catalog.getByRole("button", { name: "Pin Fit" }).click();
  await expect(pinned.getByRole("link", { name: /Fit Gym progress tracker/ })).toBeVisible();
  await expect(pinned.getByRole("button", { name: "Unpin Fit" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await catalog.getByRole("link", { name: /Fit Gym progress tracker/ }).click();
  await expect(page.getByRole("heading", { name: "Fit", level: 1 })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/tools$/);
  await expect(recent.getByRole("link", { name: /Fit Gym progress tracker/ })).toBeVisible();

  const search = page.getByRole("searchbox", { name: "Search tools" });
  await search.fill("gym");
  await expect(catalog.getByRole("link", { name: /Fit Gym progress tracker/ })).toBeVisible();
  await search.fill("not a tool");
  await expect(catalog).toContainText("No tools match");
  await expect(catalog.getByRole("link", { name: /Fit Gym progress tracker/ })).toHaveCount(0);
  await expect(pinned.getByRole("link", { name: /Fit Gym progress tracker/ })).toBeVisible();
  await expect(recent.getByRole("link", { name: /Fit Gym progress tracker/ })).toBeVisible();

  await pinned.getByRole("button", { name: "Unpin Fit" }).click();
  await expect(pinned).toContainText("Nothing pinned yet");
});

test("direct module and storage-proof URLs remain accessible", async ({ page }) => {
  await page.goto("/fit");
  await expect(page.getByRole("heading", { name: "Fit", level: 1 })).toBeVisible();
  await page.goto("/storage-proof");
  await expect(page.getByRole("heading", { name: "Phase 1 — storage proof" })).toBeVisible();
  await expect(page.locator("#storage-status")).toContainText("ready");
  await page.getByRole("link", { name: "Back to tools" }).click();
  await expect(page).toHaveURL(/\/tools$/);
});

import { expect, test } from "./fixtures";

async function seedAccount(page: import("@playwright/test").Page) {
  await page.evaluate(() => {
    localStorage.setItem("lastAccount", "test-user");
    localStorage.setItem("knownAccounts", JSON.stringify(["test-user"]));
  });
}

test("navigates between site pages and loads Fit only when opened", async ({ page }) => {
  const fitRequests: string[] = [];
  page.on("request", (request) => {
    if (
      /\/(?:src\/apps\/fit\/FitPage\.tsx|assets\/FitPage-[^/]+\.js)(?:\?|$)/.test(request.url())
    ) {
      fitRequests.push(request.url());
    }
  });

  await page.goto("/");
  await seedAccount(page);
  await page.reload();
  await expect(page).toHaveURL(/\/apps$/);

  // Top bar with welcome message (no "Apps" heading)
  await expect(page.locator(".topbar-welcome")).toContainText("Welcome, test-user.");
  expect(fitRequests).toHaveLength(0);

  // Click Fit icon
  await page.getByRole("link", { name: "Fit" }).click();
  await expect(page).toHaveURL(/\/fit$/);
  await expect(page.getByRole("heading", { name: "Fit", level: 1 })).toBeVisible();
  expect(fitRequests).toHaveLength(1);

  await page.goBack();
  await expect(page.locator(".topbar-welcome")).toContainText("Welcome, test-user.");
  await page.goForward();
  await expect(page.getByRole("heading", { name: "Fit", level: 1 })).toBeVisible();
  expect(fitRequests).toHaveLength(1);
});

test("catalog has pinned section, tabs, and search", async ({ page }) => {
  await page.goto("/");
  await seedAccount(page);
  await page.reload();
  await expect(page).toHaveURL(/\/apps$/);

  // Pinned section is visible with empty state
  await expect(page.locator(".section-header").filter({ hasText: "[Pinned]" })).toBeVisible();
  await expect(
    page
      .locator(".catalog-section")
      .filter({ has: page.locator(".section-header", { hasText: "[Pinned]" }) }),
  ).toContainText("Pin an app to keep it here.");

  // Tabs: All (active), Coming Soon — now inside the section header
  const allTab = page.getByRole("tab", { name: "[All]" });
  const comingTab = page.getByRole("tab", { name: "[Coming Soon]" });
  await expect(allTab).toHaveAttribute("aria-selected", "true");
  await expect(comingTab).toHaveAttribute("aria-selected", "false");

  // All tab shows search and Fit icon
  await expect(page.locator("#app-search")).toBeVisible();
  await expect(page.getByRole("link", { name: "Fit" })).toBeVisible();

  // Coming Soon tab shows empty state
  await comingTab.click();
  await expect(comingTab).toHaveAttribute("aria-selected", "true");
  await expect(page.locator(".catalog")).toContainText("Nothing in the pipeline yet.");

  // Pin Fit via context menu
  await allTab.click();
  const fitLink = page.getByRole("link", { name: "Fit" });
  await fitLink.click({ button: "right" });
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Pin" }).click();

  // Pinned section now shows Fit
  await expect(
    page
      .locator(".catalog-section")
      .filter({ has: page.locator(".section-header", { hasText: "[Pinned]" }) })
      .getByRole("link", { name: "Fit" }),
  ).toBeVisible();

  // Unpin via context menu on the pinned icon
  const pinnedFitLink = page
    .locator(".catalog-section")
    .filter({ has: page.locator(".section-header", { hasText: "[Pinned]" }) })
    .getByRole("link", { name: "Fit" });
  await pinnedFitLink.click({ button: "right" });
  await page.getByRole("button", { name: "Unpin" }).click();
  await expect(
    page
      .locator(".catalog-section")
      .filter({ has: page.locator(".section-header", { hasText: "[Pinned]" }) }),
  ).toContainText("Pin an app to keep it here.");

  // Search filters apps
  await page.locator("#app-search").fill("gym");
  await expect(page.getByRole("link", { name: "Fit" })).toBeVisible();
  await page.locator("#app-search").fill("not an app");
  await expect(page.locator(".catalog")).toContainText('No apps match "not an app".');
  await expect(page.getByRole("link", { name: "Fit" })).toHaveCount(0);
});

test("direct /fit URL works with an account", async ({ page }) => {
  await page.goto("/");
  await seedAccount(page);
  await page.reload();
  await page.goto("/fit");
  await expect(page.getByRole("heading", { name: "Fit", level: 1 })).toBeVisible();
});

test("404 page for unknown routes", async ({ page }) => {
  await page.goto("/");
  await seedAccount(page);
  await page.reload();
  await page.goto("/nothing-here");
  await expect(page.getByRole("heading", { name: "Nothing at this address." })).toBeVisible();
});

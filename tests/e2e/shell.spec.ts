import { expect, test } from "./fixtures";

async function seedAccount(page: import("@playwright/test").Page) {
  await page.evaluate(() => {
    localStorage.setItem("lastAccount", "test-user");
    localStorage.setItem("knownAccounts", JSON.stringify(["test-user"]));
  });
}

test("navigates between site pages and lazy-loads app modules", async ({ page }) => {
  const forgeRequests: string[] = [];
  page.on("request", (request) => {
    if (
      /\/(?:src\/apps\/forge\/ForgePage\.tsx|assets\/ForgePage-[^/]+\.js)(?:\?|$)/.test(
        request.url(),
      )
    ) {
      forgeRequests.push(request.url());
    }
  });

  await page.goto("/");
  await seedAccount(page);
  await page.reload();
  await expect(page).toHaveURL(/\/apps$/);

  // Top bar with welcome message
  await expect(page.locator(".topbar-welcome")).toContainText("Welcome, test-user.");
  expect(forgeRequests).toHaveLength(0);

  // Direct navigation to /forge (lazy-loaded)
  await page.goto("/forge");
  await expect(page.getByRole("heading", { name: "Forge", level: 1 })).toBeVisible();
  expect(forgeRequests.length).toBeGreaterThanOrEqual(1);

  await page.goBack();
  await expect(page.locator(".topbar-welcome")).toContainText("Welcome, test-user.");
  await page.goForward();
  await expect(page.getByRole("heading", { name: "Forge", level: 1 })).toBeVisible();
  expect(forgeRequests.length).toBeGreaterThanOrEqual(1);
});

test("catalog has bottom tab bar, Favourites, and All Apps with search", async ({ page }) => {
  await page.goto("/");
  await seedAccount(page);
  await page.reload();
  await expect(page).toHaveURL(/\/apps$/);

  const activePanel = () => page.locator(".catalog-panel.active");

  // Bottom tab bar with 3 icon buttons
  const tabBar = page.locator(".tab-bar");
  await expect(tabBar).toBeVisible();
  const dashboardBtn = tabBar.getByRole("button", { name: "Dashboard" });
  const favouritesBtn = tabBar.getByRole("button", { name: "Favourites" });
  const allAppsBtn = tabBar.getByRole("button", { name: "All Apps" });
  await expect(dashboardBtn).toBeVisible();
  await expect(favouritesBtn).toBeVisible();
  await expect(allAppsBtn).toBeVisible();

  // Default tab is All Apps (active)
  await expect(allAppsBtn).toHaveAttribute("aria-current", "page");

  // Search is visible on All Apps tab
  await expect(page.locator("#app-search")).toBeVisible();

  // All Apps tab shows 4 apps
  await expect(activePanel().locator(".app-grid-item")).toHaveCount(4);
  for (const name of ["Forge", "Fission", "Crypto", "Sudoku"]) {
    await expect(
      activePanel()
        .locator(".app-grid-item")
        .filter({ has: page.getByRole("img", { name }) }),
    ).toBeVisible();
  }

  // Switch to Favourites — empty state
  await favouritesBtn.click();
  await expect(favouritesBtn).toHaveAttribute("aria-current", "page");
  await expect(activePanel()).toContainText("Pin an app to add it here.");
  // Search is hidden on Favourites tab
  await expect(page.locator("#app-search")).not.toBeVisible();

  // Switch back to All Apps and pin an app
  await allAppsBtn.click();
  const forgeIcon = activePanel()
    .locator(".app-grid-item")
    .filter({ has: page.getByRole("img", { name: "Forge" }) });
  await forgeIcon.hover();
  await page.waitForTimeout(450);
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Pin" }).click();

  // Now Favourites shows Forge
  await favouritesBtn.click();
  await expect(
    activePanel()
      .locator(".app-grid-item")
      .filter({ has: page.getByRole("img", { name: "Forge" }) }),
  ).toBeVisible();

  // Unpin via hover on the favourites icon
  const favItem = activePanel()
    .locator(".app-grid-item")
    .filter({ has: page.getByRole("img", { name: "Forge" }) });
  await favItem.hover();
  await page.waitForTimeout(450);
  await page.getByRole("button", { name: "Unpin" }).click();
  await expect(activePanel()).toContainText("Pin an app to add it here.");

  // Dashboard tab shows placeholder
  await dashboardBtn.click();
  await expect(dashboardBtn).toHaveAttribute("aria-current", "page");
  await expect(page.locator(".dashboard-lead")).toContainText(
    "Your activity and progress at a glance.",
  );
});

test("direct /forge URL works with an account", async ({ page }) => {
  await page.goto("/");
  await seedAccount(page);
  await page.reload();
  await page.goto("/forge");
  await expect(page.getByRole("heading", { name: "Forge", level: 1 })).toBeVisible();
});

test("404 page for unknown routes", async ({ page }) => {
  await page.goto("/");
  await seedAccount(page);
  await page.reload();
  await page.goto("/nothing-here");
  await expect(page.getByRole("heading", { name: "Nothing at this address." })).toBeVisible();
});

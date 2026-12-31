import { expect, test } from "./fixtures";

test.describe("account creation and switching", () => {
  test("creates an account from the landing page", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "scrapreactor.dev" })).toBeVisible();

    // Landing shows [enter] link
    const enterLink = page.getByRole("link", { name: "[enter]" });
    await expect(enterLink).toBeVisible();

    // Click [enter] → /account/create (0 known accounts)
    await enterLink.click();
    await expect(page).toHaveURL(/\/account\/create$/);
    await expect(page.getByRole("heading", { name: "Create Account" })).toBeVisible();

    // Button disabled until valid username
    const input = page.locator("#create-username");
    const createBtn = page.getByRole("button", { name: "Create" });
    await expect(createBtn).toBeDisabled();

    // Type valid username
    await input.fill("demo-user");
    await expect(createBtn).toBeEnabled();
    await createBtn.click();

    // Lands on /apps
    await expect(page).toHaveURL(/\/apps$/);
    await expect(page.locator(".topbar-welcome")).toContainText("Welcome, demo-user.");
  });

  test("reopens last account on reload", async ({ page }) => {
    // Create account
    await page.goto("/");
    await page.getByRole("link", { name: "[enter]" }).click();
    await expect(page).toHaveURL(/\/account\/create$/);
    await page.locator("#create-username").fill("returning-user");
    await page.getByRole("button", { name: "Create" }).click();
    await expect(page).toHaveURL(/\/apps$/);
    await expect(page.locator(".topbar-welcome")).toContainText("Welcome, returning-user.");

    // New page: goes to / → auto-redirect to /apps
    const newPage = await page.context().newPage();
    await newPage.goto("/");
    await expect(newPage).toHaveURL(/\/apps$/);
    await expect(newPage.locator(".topbar-welcome")).toContainText("Welcome, returning-user.");
    await newPage.close();
  });

  test("switches to a new account via the switch page", async ({ page }) => {
    // Create first account
    await page.goto("/");
    await page.getByRole("link", { name: "[enter]" }).click();
    await page.locator("#create-username").fill("first-user");
    await page.getByRole("button", { name: "Create" }).click();
    await expect(page).toHaveURL(/\/apps$/);
    await expect(page.locator(".topbar-welcome")).toContainText("Welcome, first-user.");

    // Open switch page
    await page.getByRole("button", { name: "Switch account" }).click();
    await expect(page).toHaveURL(/\/account\/switch$/);
    await expect(page.getByRole("heading", { name: "Switch Account" })).toBeVisible();
    await expect(page.getByRole("option", { name: "first-user" })).toBeVisible();

    // Click "Create new account"
    await page.getByRole("link", { name: "Create new account" }).click();
    await expect(page).toHaveURL(/\/account\/create$/);
    await page.locator("#create-username").fill("second-user");
    await page.getByRole("button", { name: "Create" }).click();

    // Lands on /apps with second account
    await expect(page).toHaveURL(/\/apps$/);
    await expect(page.locator(".topbar-welcome")).toContainText("Welcome, second-user.");

    // localStorage has lastAccount set
    const lastAccount = await page.evaluate(() => localStorage.getItem("lastAccount"));
    expect(lastAccount).toBe("second-user");

    // knownAccounts contains both
    const known = await page.evaluate(() => localStorage.getItem("knownAccounts"));
    expect(JSON.parse(known!)).toEqual(["first-user", "second-user"]);
  });

  test("switches to an existing account from the switch page", async ({ page }) => {
    // Create two accounts
    await page.goto("/account/create");
    await page.locator("#create-username").fill("alpha");
    await page.getByRole("button", { name: "Create" }).click();
    await expect(page).toHaveURL(/\/apps$/);

    await page.getByRole("button", { name: "Switch account" }).click();
    await page.getByRole("link", { name: "Create new account" }).click();
    await page.locator("#create-username").fill("beta");
    await page.getByRole("button", { name: "Create" }).click();
    await expect(page).toHaveURL(/\/apps$/);
    await expect(page.locator(".topbar-welcome")).toContainText("Welcome, beta.");

    // Switch to alpha via switch page
    await page.getByRole("button", { name: "Switch account" }).click();
    await expect(page).toHaveURL(/\/account\/switch$/);

    // Click on alpha (not current)
    await page.getByRole("option", { name: "alpha" }).click();
    await expect(page).toHaveURL(/\/apps$/);
    await expect(page.locator(".topbar-welcome")).toContainText("Welcome, alpha.");

    // Clicking current account is a no-op — verify we stay on /apps
    await page.getByRole("button", { name: "Switch account" }).click();
    await page.getByRole("option", { name: "alpha current" }).click();
    await expect(page).toHaveURL(/\/account\/switch$/); // no navigation
  });

  test("filters invalid characters on the create page", async ({ page }) => {
    await page.goto("/account/create");
    const input = page.locator("#create-username");
    const createBtn = page.getByRole("button", { name: "Create" });

    // Leading dash blocked
    await input.fill("-bad");
    await expect(input).toHaveValue("bad");

    // Consecutive dashes collapsed
    await input.fill("bad--name");
    await expect(input).toHaveValue("bad-name");

    // Invalid characters removed
    await input.fill("bad_name");
    await expect(input).toHaveValue("badname");

    // Uppercase lowered
    await input.fill("Cool-Name");
    await expect(input).toHaveValue("cool-name");

    // Too short → disabled
    await input.fill("a");
    await expect(createBtn).toBeDisabled();

    // Valid → enabled
    await input.fill("ab");
    await expect(createBtn).toBeEnabled();
  });

  test("redirects to landing when no account and visiting protected routes", async ({ page }) => {
    // /apps → /
    await page.goto("/apps");
    await expect(page).toHaveURL("/");
    await expect(page.getByRole("link", { name: "[enter]" })).toBeVisible();

    // /fit → /
    await page.goto("/fit");
    await expect(page).toHaveURL("/");
    await expect(page.getByRole("link", { name: "[enter]" })).toBeVisible();

    // /account/settings → /
    await page.goto("/account/settings");
    await expect(page).toHaveURL("/");
  });

  test("allows public routes without an account", async ({ page }) => {
    await page.goto("/account/create");
    await expect(page).toHaveURL(/\/account\/create$/);
    await expect(page.getByRole("heading", { name: "Create Account" })).toBeVisible();

    await page.goto("/account/switch");
    await expect(page).toHaveURL(/\/account\/switch$/);
    await expect(page.getByRole("heading", { name: "Switch Account" })).toBeVisible();
  });

  test("settings page shows placeholder", async ({ page }) => {
    // Need an account to access settings
    await page.goto("/account/create");
    await page.locator("#create-username").fill("settings-test");
    await page.getByRole("button", { name: "Create" }).click();
    await expect(page).toHaveURL(/\/apps$/);

    // Navigate to settings via gear icon
    await page.getByRole("button", { name: "Settings" }).click();
    await expect(page).toHaveURL(/\/account\/settings$/);
    await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
    await expect(page.locator(".account-sub")).toContainText("Account settings will appear here.");
  });
});

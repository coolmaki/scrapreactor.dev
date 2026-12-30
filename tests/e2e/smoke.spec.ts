import { expect, test } from './fixtures';

test('loads the app without browser errors', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'scrapreactor.dev' })).toBeVisible();
});

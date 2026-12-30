import { expect, test } from './fixtures';

test('loads the app without browser errors', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Keep track of what matters. Leave the rest behind.' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'scrapreactor.dev' })).toHaveAttribute('href', '/');
});

import { expect, test } from './fixtures';

test('serves the supplied icons without enabling PWA installation yet', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('link[rel="icon"][href="/favicon.ico"]')).toHaveCount(1);
  await expect(page.locator('link[rel="icon"][href="/favicon.svg"]')).toHaveCount(1);
  await expect(page.locator('link[rel="apple-touch-icon"][href="/icons/apple-touch-icon.png"]')).toHaveCount(1);
  await expect(page.locator('link[rel="manifest"]')).toHaveCount(0);

  for (const path of [
    '/favicon.ico',
    '/favicon.svg',
    '/icons/apple-touch-icon.png',
    '/icons/icon-192.png',
    '/icons/icon-512.png',
    '/icons/maskable-192.png',
    '/icons/maskable-512.png',
  ]) {
    const response = await request.get(path);
    expect(response.ok(), path).toBe(true);
    expect((await response.body()).byteLength, path).toBeGreaterThan(0);
  }

  const response = await request.get('/manifest.webmanifest');
  expect(response.ok()).toBe(true);
  const manifest = await response.json();
  expect(manifest.icons).toHaveLength(4);
  expect(manifest.background_color).toBe('#0B0E0C');
});

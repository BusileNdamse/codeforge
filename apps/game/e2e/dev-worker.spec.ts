import { expect, test } from '@playwright/test';
test('the Vite dev server never registers a worker', async ({ page }) => {
  await page.addInitScript(() => {
    const register = ServiceWorkerContainer.prototype.register;
    ServiceWorkerContainer.prototype.register = function (...args) {
      document.documentElement.setAttribute(
        'data-worker-registration',
        'attempted',
      );
      return register.apply(this, args);
    };
  });
  await page.goto('http://127.0.0.1:5173/');
  await expect(page.getByRole('heading', { name: 'CodeForge' })).toBeVisible();
  await expect(page.locator('script[src="/@vite/client"]')).toHaveCount(1);
  await expect(page.locator('[data-worker-registration]')).toHaveCount(0);
  expect(
    await page.evaluate(
      async () => (await navigator.serviceWorker.getRegistrations()).length,
    ),
  ).toBe(0);
});

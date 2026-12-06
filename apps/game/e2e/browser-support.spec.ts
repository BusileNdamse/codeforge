import { managePlayers } from './playtest-support';
import { mapAction } from './region-support';
import { expect, test } from '@playwright/test';
import { brief, button, openMap, solve, start } from './region-support';

for (const server of ['dev', 'production'] as const) {
  test(
    server +
      ' creates a player and saves lab-01 on plain HTTP without randomUUID',
    async ({ page }) => {
      // Keep the browser on an untrustworthy origin while serving only local test assets.
      const origin = 'http://codeforge.test';
      const upstream =
        server === 'dev' ? 'http://127.0.0.1:5179' : 'http://127.0.0.1:4173';
      await page.route(origin + '/**', async (route) => {
        const url = new URL(route.request().url());
        await route.fulfill({
          response: await route.fetch({
            url: upstream + url.pathname + url.search,
          }),
        });
      });
      await page.addInitScript(() => {
        Reflect.deleteProperty(Crypto.prototype, 'randomUUID');
        Reflect.deleteProperty(Array.prototype, 'at');
        Reflect.deleteProperty(String.prototype, 'replaceAll');
        Reflect.deleteProperty(CanvasRenderingContext2D.prototype, 'roundRect');
        Reflect.deleteProperty(window, 'ResizeObserver');
      });
      await openMap(page, origin);
      expect(
        await page.evaluate(() => [
          isSecureContext,
          typeof crypto.randomUUID,
          typeof crypto.getRandomValues,
        ]),
      ).toEqual([false, 'undefined', 'function']);
      await brief(page, 0);
      await start(page);
      await solve(page, 0);
      await openMap(page, origin);
      await expect(page.getByText('1 of 13 missions solved')).toBeVisible();
      await mapAction(page, 'Bolt’s bay');
      await expect(page.locator('.wallet')).toHaveText(
        '25 credits · 1 crystal',
      );
      // Let outstanding local asset requests finish before Playwright closes the context.
      await page.unrouteAll({ behavior: 'wait' });
    },
  );
}

test('memory saves, older media listeners and confirmation work without newer browser APIs', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Reflect.deleteProperty(window, 'structuredClone');
    Reflect.deleteProperty(window, 'indexedDB');
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
    const original = window.matchMedia.bind(window);
    window.matchMedia = (query) => {
      const result = original(query);
      Object.defineProperties(result, {
        addEventListener: { value: undefined },
        removeEventListener: { value: undefined },
      });
      return result;
    };
  });
  await openMap(page);
  await expect(
    page.getByText("Progress won't be saved on this device."),
  ).toBeVisible();
  await brief(page, 0);
  await start(page);
  await solve(page, 0);
  await button(page, 'Map').click();
  await mapAction(page, 'Bolt’s bay');
  await button(page, 'Shop').click();
  const purchase = page.waitForEvent('dialog').then(async (dialog) => {
    expect(dialog.message()).toContain('Coral shell');
    await dialog.accept();
  });
  await button(page, 'Buy Coral shell').click();
  await purchase;
  await expect(button(page, 'Equip')).toBeVisible();
  await button(page, 'Back to bay').click();
  await button(page, 'Map').click();
  await mapAction(page, 'Switch player');
  const deletion = page.waitForEvent('dialog').then(async (dialog) => {
    expect(dialog.message()).toContain('Bright Fox');
    await dialog.dismiss();
  });
  await managePlayers(page);
  await button(page, 'Hold to delete Bright Fox').press('Enter');
  await deletion;
  await expect(page.getByLabel('Rename player')).toHaveValue('Bright Fox');
});

test('denied offline and persistent storage APIs do not interrupt a successful save', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const denied = () => {
      throw new DOMException('Denied by browser policy', 'SecurityError');
    };
    Object.defineProperty(navigator, 'serviceWorker', { get: denied });
    Object.defineProperty(navigator, 'storage', { get: denied });
  });
  await openMap(page);
  await brief(page, 0);
  await start(page);
  await solve(page, 0);
  await openMap(page);
  await expect(page.getByText('1 of 13 missions solved')).toBeVisible();
});

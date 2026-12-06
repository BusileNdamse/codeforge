import { test, expect } from '@playwright/test';
import { button, openMap, brief } from './region-support';
import { holdClock } from './playback-support';
test('the introduction plays once per player, and watching or skipping never earns progress', async ({
  page,
}) => {
  await page.clock.install();
  await openMap(page);
  await brief(page, 0);
  await holdClock(page);
  const saved = () =>
    page.evaluate(async () => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const req = indexedDB.open('codeforge');
        req.onsuccess = () => resolve(req.result);
        req.onerror = () =>
          reject(req.error ?? Error('Opening save database failed'));
      });
      try {
        return await Promise.all(
          ['wallet', 'attempts', 'progress'].map(
            (name) =>
              new Promise<unknown[]>((resolve, reject) => {
                const r = db.transaction(name).objectStore(name).getAll();
                r.onsuccess = () => resolve(r.result as unknown[]);
                r.onerror = () =>
                  reject(r.error ?? Error('Reading progress failed'));
              }),
          ),
        );
      } finally {
        db.close();
      }
    });
  const before = await saved();
  await page.locator('.card-start').click();
  await expect(page.locator('.show-me')).toHaveAttribute('data-mode', 'auto');
  await page.clock.runFor(4900);
  await expect(button(page, 'Skip demo')).toBeVisible();
  await page.clock.runFor(3000);
  await expect(button(page, 'wave')).toBeVisible();
  expect(await saved()).toEqual(before);
  await button(page, 'Hint').click();
  await button(page, 'Watch Bolt show me').click();
  await button(page, 'Skip demo').click();
  expect(await saved()).toEqual(before);
  await page.clock.resume();
  await page.reload();
  await button(page, 'Play').click();
  await button(page, 'Forge Lab').click();
  await brief(page, 0);
  await page.locator('.card-start').click();
  await expect(button(page, 'wave')).toBeVisible();
  await expect(page.locator('.show-me')).toHaveCount(0);
  expect(await saved()).toEqual(before);
});

import { expect, test, type Page } from '@playwright/test';
import { recordings } from '../e2e/fixtures/mistake-plans';
import { enterMission } from '../e2e/enter-mission';
import { brief, button, mapAction, solve } from '../e2e/region-support';
import { seedLab } from '../e2e/save-support';
import { recordReview } from './record-review';
import type { Profile } from '../src/save/database';
const folder = '../../evidence/step-16';
for (const [kind, { id }] of Object.entries(recordings)) {
  test('recorded explanation ' + kind, async ({ page }) => {
    await page.goto('/e2e/fixtures/mission.html?id=' + id + '&mistake=' + kind);
    await enterMission(page);
    await button(page, 'GO').click();
    const card = page.locator('.mistake-card');
    await expect(card).toHaveAttribute('data-mistake', kind, {
      timeout: 25000,
    });
    await expect(page.locator('.block-note')).toHaveCount(0);
    await page.screenshot({ path: folder + '/' + kind + '.png' });
  });
}
async function sample(page: Page, place: string) {
  const fps = await page.evaluate(
    () =>
      new Promise<number>((resolve) =>
        requestAnimationFrame((start) => {
          let frames = 0;
          function tick(now: number) {
            frames++;
            if (now - start >= 1600) resolve((frames * 1000) / (now - start));
            else requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        }),
      ),
  );
  console.log('PERSONALITY_FPS', place, fps.toFixed(1));
  expect(fps).toBeGreaterThanOrEqual(30);
}
test('return greeting, idle, tap, upgrade dance and high five on a phone', async ({
  browser,
  baseURL,
}) => {
  await recordReview(
    browser,
    baseURL!,
    folder,
    'bolt.webm',
    async (page, clips) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await seedLab(page);
      await page.goto('/');
      // This fixture represents a saved profile whose last visit was two days ago.
      await page.evaluate(async () => {
        const db = await new Promise<IDBDatabase>((resolve) => {
          const request = indexedDB.open('codeforge');
          request.onsuccess = () => resolve(request.result);
        });
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction('profiles', 'readwrite'),
            store = tx.objectStore('profiles'),
            all = store.getAll() as IDBRequest<Profile[]>;
          all.onsuccess = () =>
            store.put({
              ...all.result[0]!,
              lastPlayedAt: Date.now() - 172800000,
            });
          tx.oncomplete = () => resolve();
          tx.onabort = () =>
            reject(tx.error ?? Error('Return fixture aborted'));
        });
        db.close();
      });
      await button(page, 'Play').click();
      const hello = button(page, "You're back!");
      await expect(hello).toBeVisible();
      const session = await page.context().newCDPSession(page);
      await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      const start = Date.now();
      await sample(page, 'sky');
      await hello.click();
      await sample(page, 'tap');
      clips.push([start, Date.now()]);
      await button(page, 'Forge Lab').click();
      await mapAction(page, 'Bolt’s bay');
      const garage = Date.now();
      await button(page, 'Hello').click();
      await sample(page, 'garage');
      clips.push([garage, Date.now()]);
      await button(page, 'Map').click();
      await brief(page, 12);
      await session.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      await solve(page, 12);
      const win = Date.now();
      await expect(page.locator('.bolt-cheer')).toHaveText(
        'Power core online!',
      );
      await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await sample(page, 'boss win');
      const painted = await page
        .locator('.win-room')
        .evaluate((canvas: HTMLCanvasElement) => {
          const ctx = canvas.getContext('2d')!;
          return ctx
            .getImageData(0, 0, canvas.width, canvas.height)
            .data.some((v, i) => i % 4 === 3 && v > 0);
        });
      expect(painted).toBe(true);
      await sample(page, 'approach');
      await button(page, 'High five').click();
      await expect(page.locator('.bolt-cheer')).toHaveText('Up top!');
      await sample(page, 'high five');
      clips.push([win, Date.now()]);
      await button(page, 'Map').click();
      await mapAction(page, 'Bolt’s bay');
      await expect(
        page.getByRole('img', { name: 'Power core online!' }),
      ).toBeVisible();
      const core = Date.now();
      await sample(page, 'core');
      clips.push([core, Date.now()]);
      expect(errors).toEqual([]);
    },
  );
});

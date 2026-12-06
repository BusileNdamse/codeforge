import { clearPlan } from '../e2e/region-support';
import { advanceTo, holdClock, visibleFrame } from '../e2e/playback-support';
import { mapAction } from '../e2e/region-support';
import { test, expect } from '@playwright/test';
import { awakeningLab, lessons, hasDiscovery } from '@codeforge/content';
import { mkdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import {
  button,
  openMap,
  brief,
  start,
  executeSolution,
  solve,
  build,
} from '../e2e/region-support';
import { seedLab } from '../e2e/save-support';
import { board, contactSheet, type Pair } from './room-sheet';
import { recordReview } from './record-review';
const dir = resolve('../../evidence/step-08c');
test.describe.configure({ mode: 'parallel' });
for (const device of ['phone', 'desktop'] as const)
  test(
    device +
      ' records the building, discoveries, Python and every before/after pair',
    async ({ page }) => {
      test.setTimeout(240000);
      const phone = device === 'phone';
      await page.setViewportSize(
        phone ? { width: 390, height: 844 } : { width: 1280, height: 800 },
      );
      await mkdir(dir, { recursive: true });
      const shot = (name: string) =>
        page.screenshot({
          path: join(dir, device + '-' + name + '.png'),
          animations: 'allow',
        });
      await page.clock.install();
      await openMap(page);
      await expect(page.locator('.machine-window')).toHaveCount(13);
      await shot('map-fresh');
      const pairs: Pair[] = [];
      for (const [i, level] of awakeningLab.entries()) {
        if (i === 0) await holdClock(page);
        await brief(page, i);
        if (i === 0) {
          await expect(page.locator('.entering')).toBeVisible();
          await page.clock.runFor(270);
          await shot('enter-room');
          await page.clock.resume();
        }
        await start(page);
        if (i === 3) {
          if (
            (await button(page, 'Code').getAttribute('aria-pressed')) !== 'true'
          )
            await button(page, 'Code').click();
          await build(page, level.referenceSolution);
          await page.locator('.python-line').first().click();
          await expect(page.locator('.python-line').first()).toHaveAttribute(
            'aria-pressed',
            'true',
          );
          await shot('code-toggle');
          await clearPlan(page);
          await button(page, 'Code').click();
        }
        const before = await board(page);
        await shot(level.id + '-before');
        await executeSolution(page, i);
        if (hasDiscovery(level.id)) {
          await expect(page.locator('[data-card]')).toBeVisible({
            timeout: 18000,
          });
          await shot(level.id + '-card');
          if (level.boss) await holdClock(page);
          await button(page, 'Collect card').click();
          if (i === 2) {
            await button(page, 'Show me!').click();
            await expect(page.locator('.line-pair')).toHaveCount(4);
            await shot('python-reveal');
            await button(page, 'Continue').click();
          }
          if (level.boss)
            for (let n = 0; n < 5; n++) {
              await advanceTo(page, page.locator('[data-ending="' + n + '"]'));
              await page.clock.runFor(n === 0 ? 550 : 220);
              await shot('ending-' + (n + 1));
              await button(
                page,
                n === 2 ? 'Skip lesson' : n === 4 ? 'Continue' : 'Next moment',
              ).click();
              if (n === 4) {
                await page.clock.resume();
                await button(page, 'Continue to reward').click();
              }
            }
        }
        await button(page, 'Play again').click();
        await expect(page.locator('.world-view')).toHaveAttribute(
          'data-light',
          'lit',
        );
        const after = await board(page);
        await shot(level.id + '-after');
        pairs.push({ label: lessons[i]!.system, before, after });
        await button(page, 'Map').click();
        if (i === 6 || level.boss) {
          await page.waitForTimeout(1500);
          if (level.boss) {
            await page.locator('.core-room').scrollIntoViewIfNeeded();
            await shot('map-basement');
          }
          await page.evaluate(() => window.scrollTo(0, 0));
          await shot(i === 6 ? 'map-half' : 'map-complete');
          await mapAction(page, 'Bolt’s brain');
          await expect(page.locator('.skills-route li')).toHaveCount(7);
          await shot(i === 6 ? 'brain-before' : 'brain-after');
          await mapAction(page, 'Back');
        }
      }
      await contactSheet(page, pairs, phone);
      await shot('contact-sheet');
    },
  );
test('record the returning inventor and the entire first spark ending with audio', async ({
  browser,
  baseURL,
}) => {
  test.setTimeout(200000);
  await recordReview(
    browser,
    baseURL!,
    dir,
    'adventure.webm',
    async (page, clips) => {
      // The returning inventor has already repaired ten rooms. Delivery is next.
      await seedLab(page, ['lab-11', 'lab-12']);
      const began = Date.now();
      await page.waitForTimeout(800);
      await brief(page, 10);
      await start(page);
      await executeSolution(page, 10);
      await expect(page.locator('[data-card="lab-11"]')).toBeVisible({
        timeout: 18000,
      });
      await page.waitForTimeout(1350);
      await button(page, 'Collect card').click();
      await button(page, 'Map').click();
      await page.locator('.just-lit').scrollIntoViewIfNeeded();
      await page.waitForTimeout(1500);
      clips.push([began, Date.now()]);
      await brief(page, 11);
      await start(page);
      await solve(page, 11);
      await button(page, 'Map').click();
      const boss = Date.now();
      await brief(page, 12);
      await start(page);
      await executeSolution(page, 12);
      await expect(button(page, 'Collect card')).toBeVisible({
        timeout: 22000,
      });
      await Promise.all([
        visibleFrame(page, '[data-ending="0"]'),
        button(page, 'Collect card').click(),
      ]);
      await button(page, 'Skip lesson').click({ timeout: 16000 });
      await visibleFrame(page, '[data-ending="4"]');
      await button(page, 'Continue to reward').click({ timeout: 10000 });
      await expect(page.getByRole('dialog')).toBeVisible({ timeout: 7000 });
      await page.waitForTimeout(700);
      clips.push([boss, Date.now()]);
    },
  );
});

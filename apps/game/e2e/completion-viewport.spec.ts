import { test, expect } from '@playwright/test';
import { awakeningLab } from '@codeforge/content';
import { loopCanyon } from '@codeforge/content/loop-canyon';
import {
  openMap,
  mapAction,
  button,
  brief,
  discoveriesBeforeReward,
} from './region-support';
import { seedCanyon, island, buildLoop, canyonStop } from './canyon-support';

for (const [width, height] of [
  [360, 640],
  [640, 360],
  [390, 844],
  [844, 390],
  [1280, 800],
  [800, 1280],
] as const)
  for (const size of ['normal', 'extra'] as const)
    for (const canyon of [false, true]) {
      test(`${canyon ? 'Canyon' : 'Lab'} completes all 13 missions at ${width}x${height} ${size}`, async ({
        page,
      }) => {
        test.setTimeout(150000);
        page.setDefaultTimeout(9000);
        await page.setViewportSize({ width, height });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.clock.install();
        if (canyon) await seedCanyon(page, 0);
        else await openMap(page);
        await mapAction(page, 'Settings');
        await page.getByLabel('Text size').selectOption(size);
        await expect(page.locator('html')).toHaveAttribute(
          'data-text-size',
          size,
        );
        await button(page, 'Back to map').click();
        if (canyon) {
          await island(page);
          await button(page, 'Skip journey').click();
          await canyonStop(page, 0);
        } else await brief(page, 0);
        for (const level of canyon ? loopCanyon : awakeningLab)
          await test.step(level.id, async () => {
            if (level.starterSource || (!canyon && level.order >= 6))
              await button(page, 'Start').click();
            if (level.starterSource) {
              await button(page, 'Skip Glitch').click();
              await button(page, 'Clear').click();
            }
            if (level.id === 'can-01') {
              await page.clock.fastForward(3100);
              await button(page, 'Build my loop').click();
            }
            if (level.id === 'lab-03' || level.id === 'can-05') {
              await button(page, 'Add wave').click();
              await button(page, 'GO').click();
              await page.clock.fastForward(1500);
              const missing = page.locator('.missing-goal');
              await expect(missing).toContainText('wave on the hand sign');
              await expect(missing).toBeInViewport({ ratio: 1 });
              await expect(
                page.locator('.goal-list [data-missing=true]'),
              ).toHaveCount(1);
              await button(page, 'Clear').click();
            }
            const goals = page.locator('.goal-list li');
            await expect(goals).toHaveCount(level.world.goals.length);
            if (level.ui.mode === 'instant') {
              for (const line of level.referenceSolution.split('\n')) {
                await button(page, line.replace('()', '')).click();
                await page.clock.fastForward(850);
              }
            } else {
              await buildLoop(page, level.referenceSolution);
              await button(page, 'GO').click();
              await page.clock.fastForward(60000);
            }
            const celebration = page.locator(
              '.completion-strip,.success-overlay',
            );
            await expect(celebration).toBeInViewport({ ratio: 1 });
            const next = celebration.locator('button').first();
            await expect(next).toBeFocused();
            await expect(next).toBeInViewport({ ratio: 1 });
            await page.clock.fastForward(4000);
            await discoveriesBeforeReward(page);
            const card = page.locator('.success-overlay');
            const advance = card.getByRole('button', {
              name: 'Next',
              exact: true,
            });
            await expect(card).toBeInViewport({ ratio: 1 });
            await expect(card.locator('#win-title')).toHaveCSS(
              'hyphens',
              'none',
            );
            await expect(card.locator('#win-title')).toBeInViewport({
              ratio: 1,
            });
            await expect(advance).toBeFocused();
            await expect(advance).toBeInViewport({ ratio: 1 });
            if (
              level.id === 'lab-boss' &&
              width === 390 &&
              height === 844 &&
              size === 'extra' &&
              process.env.CODEFORGE_PLAYTEST_EVIDENCE
            )
              await page.screenshot({
                path: '../../docs/screenshots/step-12-2/success.png',
              });
            if (
              process.env.CODEFORGE_GROVE_EVIDENCE &&
              level.id === 'lab-boss' &&
              width === 390 &&
              height === 844 &&
              size === 'extra'
            )
              await page.screenshot({
                path: '../../docs/screenshots/step-13a/reward-after.png',
              });
            await advance.click();
          });
      });
    }

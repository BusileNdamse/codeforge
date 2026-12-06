import { fakeVoice } from './reach-support';
import { clearPlan } from './region-support';
import {
  captureCompactBoss,
  checkWinBudget,
  measureWinBolt,
  checkBoltHeight,
} from './win-budget';
import { wideFont } from './reach-support';
import { holdClock } from './playback-support';
import { test, expect } from '@playwright/test';
import { awakeningLab } from '@codeforge/content';
import { loopCanyon } from '@codeforge/content/loop-canyon';
import {
  openMap,
  start,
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
      test.beforeEach(async ({ page }) => {
        await fakeVoice(page);
      });
      test(`${canyon ? 'Canyon' : 'Lab'} completes all 13 missions at ${width}x${height} ${size}`, async ({
        page,
      }, info) => {
        test.setTimeout(150000);
        page.setDefaultTimeout(9000);
        if (
          process.env.CODEFORGE_WIDE_FONT ||
          info.project.name === 'wide-font'
        )
          await wideFont(page);
        await measureWinBolt(page);
        await page.setViewportSize({ width, height });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.clock.install();
        if (canyon) await seedCanyon(page, 0);
        else await openMap(page);
        await mapAction(page, 'Settings');
        await page.locator('button[data-choice="' + size + '"]').click();
        await expect(page.locator('html')).toHaveAttribute(
          'data-text-size',
          size,
        );
        await button(page, 'Map').click();
        if (canyon) {
          await island(page);
          await button(page, 'Skip journey').click();
          await canyonStop(page, 0);
        } else await brief(page, 0);
        for (const level of canyon ? loopCanyon : awakeningLab)
          await test.step(level.id, async () => {
            // Hold the introductory scene before entering it, including on a busy runner.
            if (level.starterSource) await holdClock(page);
            if (!canyon || level.order !== 1) await start(page);
            if (level.starterSource) {
              await button(page, 'Skip Glitch').click();
              await page.clock.resume();
              await clearPlan(page);
            }
            if (level.id === 'can-01') {
              await expect(button(page, 'Add repeat')).toBeVisible();
            }
            if (level.id === 'lab-03' || level.id === 'can-05') {
              await button(page, 'Add wave').click();
              await button(page, 'GO').click();
              await page.clock.fastForward(1500);
              const missing = page.locator('.missing-goal');
              await expect(missing).toContainText('Wave at the ring');
              await expect(missing).toBeInViewport({ ratio: 1 });
              await expect(
                page.locator('.goal-list [data-missing=true]'),
              ).toHaveCount(1);
              await clearPlan(page);
            }
            const goals = page.locator('.goal-list li');
            const reach = level.world.goals.find((g) => g.type === 'reach');
            const shared =
              reach &&
              level.world.goals.some(
                (g) =>
                  (g.type === 'wave' && g.x === reach.x && g.y === reach.y) ||
                  (g.type === 'deliver_all_crates' &&
                    level.world.map[reach.y]?.[reach.x] === 'P'),
              );
            await expect(goals).toHaveCount(
              level.world.goals.length - Number(!!shared),
            );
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
            await checkWinBudget(card);
            if (level.boss && width === 360 && size === 'extra')
              await captureCompactBoss(page, level.id);
            await checkBoltHeight(card.locator('.win-room'));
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

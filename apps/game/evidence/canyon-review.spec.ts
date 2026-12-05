import { advanceTo, holdClock, visibleFrame } from '../e2e/playback-support';
import { test, expect } from '@playwright/test';
import { watchScreenText, noEmoji } from '../e2e/playtest-support';
import { mkdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { loopCanyon } from '@codeforge/content/loop-canyon';
import { button, mapAction, openMap } from '../e2e/region-support';
import {
  seedCanyon,
  buildLoop,
  canyonStop,
  island,
} from '../e2e/canyon-support';
import { board, contactSheet, type Pair } from './room-sheet';
import { recordReview } from './record-review';
const playtest = process.env.CODEFORGE_STEP === '10';
const dir = resolve('../../evidence/step-' + (playtest ? '10' : '09'));
test.describe.configure({ mode: 'parallel' });
for (const device of ['phone', 'desktop']) {
  test(
    device + ' follows every stop from the dock to the station clock',
    async ({ page }) => {
      test.setTimeout(360000);
      await page.clock.install();
      const scanned = await watchScreenText(page);
      await mkdir(dir, { recursive: true });
      const phone = device === 'phone';
      await page.setViewportSize(
        phone ? { width: 390, height: 844 } : { width: 1280, height: 800 },
      );
      const shot = async (name: string) => {
        await noEmoji(page);
        if (
          playtest &&
          ![
            'teaching-moves',
            'teaching-repeat',
            'rooms',
            'boss-ending',
            'can-boss-controls',
            'can-boss-code',
            'sensor-grove',
          ].includes(name)
        )
          return;
        await page.screenshot({
          path: join(dir, device + '-' + name + '.png'),
        });
      };
      await openMap(page);
      await button(page, 'Sky map').click();
      await expect(
        page.getByRole('heading', { name: 'Sky map' }),
      ).toBeVisible();
      await shot('sky-before');
      await seedCanyon(page, 0);
      await button(page, 'Sky map').click();
      await expect(page.getByText('Board the airship')).toBeVisible();
      await shot('sky-after');
      await holdClock(page);
      await page
        .getByRole('button', { name: /Loop Canyon/ })
        .filter({ hasNotText: 'Sensor Grove' })
        .click();
      await advanceTo(page, page.locator('[data-cinema=journey]'));
      await button(page, 'Next moment').click();
      await shot('journey');
      await button(page, 'Skip journey').click();
      await page.clock.resume();
      const pairs: Pair[] = [];
      for (const [i, level] of loopCanyon.entries()) {
        await expect(page.locator('.canyon-map')).toBeVisible();
        if (i === 0 || i === 6) await shot(i ? 'map-half' : 'map-fresh');
        if (i === 0 || level.starterSource) await holdClock(page);
        await canyonStop(page, i);
        if (i === 0) {
          await advanceTo(page, page.locator('[data-fold=moves]'));
          await shot('teaching-moves');
          await advanceTo(page, page.locator('[data-fold=repeat]'));
          await shot('teaching-repeat');
          await button(page, 'Build my loop').click();
          await page.clock.resume();
        }
        if (level.starterSource) {
          await advanceTo(page, page.locator('[data-glitch=changed]'));
          await shot(level.id + '-glitch');
          await page.clock.resume();
          await expect(page.locator('.mission-player')).toBeVisible();
          await button(page, 'Clear').click();
        }
        const world = page.locator('.world-view');
        await expect(world).toHaveAttribute('data-light', 'dim');
        const before = await board(page);
        await buildLoop(page, level.referenceSolution);
        if (playtest && i === 12) {
          const code = button(page, 'Code');
          if ((await code.getAttribute('aria-pressed')) === 'true')
            await code.click();
          await page.locator('[data-row]').first().scrollIntoViewIfNeeded();
          await expect(code).toHaveAttribute('aria-pressed', 'false');
          if (phone)
            await page.locator('.block-tree').evaluate((tree) => {
              const area = tree.closest('.program-scroll')!;
              area.scrollTop +=
                tree.getBoundingClientRect().top -
                area.getBoundingClientRect().top;
            });
          await shot('can-boss-controls');
          await code.click();
          await expect(page.locator('.python-line code').first()).toBeVisible();
          await shot('can-boss-code');
          await code.click();
        }
        if (i !== 0 && i !== 8) {
          if (phone) await button(page, 'More').click();
          await page.getByLabel('Playback speed').selectOption('4');
          if (phone) await button(page, 'More').click();
        }
        if (i === 0 || i === 8) await holdClock(page);
        await button(page, 'GO').click();
        if (i === 0 || i === 8) {
          await advanceTo(page, page.locator('.loop-counter').nth(i ? 1 : 0));
          await expect(page.locator('.loop-counter')).toHaveCount(i ? 2 : 1);
          await page.locator('.loop-counter').first().scrollIntoViewIfNeeded();
          await shot(i ? 'nested-counters' : 'loop-counter');
          await page.clock.resume();
        }
        if (i === 12) {
          await expect(button(page, 'Collect card')).toBeVisible({
            timeout: 30000,
          });
          await holdClock(page);
        }
        if ([0, 3, 8, 12].includes(i))
          await button(page, 'Collect card').click({ timeout: 30000 });
        if (i === 0) {
          await button(page, 'Show me!').click();
          await expect(
            page.getByText('Programmers call this a loop.'),
          ).toBeVisible();
          await shot('loop-reveal');
          await button(page, 'Continue').click();
        }
        if (i === 12) {
          await advanceTo(page, page.locator('[data-cinema=ending]'));
          await button(page, 'Next moment').click();
          await expect(page.locator('[data-train]')).toBeVisible();
          await shot('boss-ending');
          if (playtest) {
            await button(page, 'Next moment').click();
            await shot('sensor-grove');
          }
          await button(page, 'Skip ending').click();
          await page.clock.resume();
        }
        await expect(
          page.getByRole('heading', { name: 'Mission complete!' }),
        ).toBeVisible({ timeout: 30000 });
        await button(page, 'Map').click();
        await canyonStop(page, i);
        if (level.starterSource) await button(page, 'Skip Glitch').click();
        await expect(world).toHaveAttribute('data-light', 'lit');
        pairs.push({
          label: level.story!.system,
          before,
          after: await board(page),
        });
        await button(page, 'Map').click();
      }
      await expect(page.locator('[data-train]')).toBeVisible();
      await shot('map-complete');
      await mapAction(page, 'Bolt’s brain');
      await button(page, 'What you can do now').click();
      await expect(
        page.getByRole('heading', { name: 'Loop Canyon' }),
      ).toBeVisible();
      await shot('field-notes');
      await button(page, 'Certificate').click();
      await expect(button(page, 'Save image')).toBeEnabled();
      await shot('certificate');
      await contactSheet(page, pairs, phone, 'Loop Canyon');
      await shot('rooms');
      scanned();
    },
  );
}
test('phone film follows the airship, the first repeat, nested wheels and the Loop Line', async ({
  browser,
  baseURL,
}) => {
  test.setTimeout(180000);
  await recordReview(
    browser,
    baseURL!,
    dir,
    playtest ? 'playtest-build.webm' : 'loop-canyon.webm',
    async (page, clips) => {
      await seedCanyon(page, 12, true, ['can-01']);
      await island(page);
      const wait = async (ms: number) => {
        const start = Date.now();
        await page.waitForTimeout(ms);
        clips.push([start, Date.now()]);
      };
      await visibleFrame(page, '[data-cinema=journey]');
      const flight = Date.now();
      await expect(page.locator('.canyon-map')).toBeVisible({ timeout: 26000 });
      if (!playtest) clips.push([flight, Date.now()]);
      await canyonStop(page, 0);
      await expect(page.locator('[data-fold]')).toBeVisible();
      await wait(4200);
      await button(page, 'Build my loop').click();
      await button(page, 'Map').click();
      await canyonStop(page, 12);
      await buildLoop(page, loopCanyon[12]!.referenceSolution);
      await Promise.all([
        page.waitForFunction(
          () => document.querySelectorAll('.loop-counter').length === 2,
          undefined,
          { polling: 'raf', timeout: 15000 },
        ),
        button(page, 'GO').click(),
      ]);
      await page.locator('.loop-counter').first().scrollIntoViewIfNeeded();
      await wait(4500);
      await button(page, 'Collect card').click({ timeout: 30000 });
      await visibleFrame(page, '[data-cinema=ending]');
      const ride = Date.now();
      await expect(
        page.getByRole('heading', { name: 'Mission complete!' }),
      ).toBeVisible({ timeout: 22000 });
      clips.push([ride, Date.now()]);
    },
  );
});

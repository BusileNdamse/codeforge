import { fakeVoice } from './reach-support';
import {
  contrastPhases,
  auditHeldScene,
  advanceTo,
  holdClock,
} from './playback-support';
import { quiz } from './playtest-support';
import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
import { loopCanyon } from '@codeforge/content/loop-canyon';
import { button, brief, start, solve, mapAction } from './region-support';
import { seedCanyon, island, canyonStop, buildLoop } from './canyon-support';

const audit = async (page: Page) =>
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
test.beforeEach(async ({ page }) => {
  await page.clock.install();
});
test.beforeEach(async ({ page }) => {
  await fakeVoice(page);
});
test.use({ viewport: { width: 390, height: 844 } });
test('the generator unlocks the sky route and the airship flies once', async ({
  page,
}) => {
  test.setTimeout(100000);
  await seedCanyon(page, 0, false);
  await expect(page.locator('.region h1')).toHaveCSS('hyphens', 'none');
  await button(page, 'Sky map').click();
  await expect(page.getByRole('heading', { name: 'Sky map' })).toHaveCSS(
    'hyphens',
    'none',
  );
  await expect(
    page
      .getByRole('button', { name: /Loop Canyon/ })
      .filter({ hasNotText: 'Sensor Grove' }),
  ).toBeDisabled();
  await expect(
    page.locator('.sky-route [aria-disabled=true] .sky-lock'),
  ).toHaveCount(6);
  await audit(page);
  await page.getByRole('button', { name: /Forge Lab/ }).click();
  await brief(page, 12);
  await start(page);
  await solve(page, 12);
  await button(page, 'Map').click();
  await holdClock(page);
  await island(page);
  await advanceTo(page, page.locator('[data-cinema=journey]'));
  await expect(page.locator('[data-cinema=journey] h1')).toHaveCSS(
    'hyphens',
    'none',
  );
  await button(page, 'Skip journey').click();
  await page.clock.resume();
  await expect(page.locator('.canyon-map')).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Loop Canyon', exact: true }),
  ).toHaveCSS('hyphens', 'none');
  await audit(page);
  await island(page);
  await expect(
    page.getByRole('heading', { name: 'Loop Canyon', exact: true }),
  ).toBeVisible();
  await expect(page.locator('[data-cinema]')).toHaveCount(0);
  await page.reload();
  await button(page, 'Play').click();
  await expect(
    page.locator('.sky-route [aria-current=location]'),
  ).toHaveAccessibleName(/Loop Canyon/);
  await page.getByRole('button', { name: 'Play 1', exact: true }).click();
  await expect(page.locator('.mission-pattern')).toBeVisible();
});
test('build the first four canyon plans, watch the count and collect the loop lesson', async ({
  page,
}) => {
  test.setTimeout(120000);
  await seedCanyon(page, 0);
  await island(page);
  await button(page, 'Skip journey').click();
  await page.locator('[data-level=can-01] button').click();
  await expect(page.locator('.mission-pattern svg')).toHaveCount(1);
  await expect(page.locator('.mission-pattern')).toContainText('×6');
  await audit(page);
  for (let i = 0; i < 4; i++) {
    await start(page);
    await buildLoop(page, loopCanyon[i]!.referenceSolution);
    if (i === 0) {
      // Sample the visible counter each animation frame, including brief iterations.
      await Promise.all([
        page.waitForFunction(
          () =>
            Array.from(document.querySelectorAll('.loop-counter')).some(
              (el) =>
                el.textContent === '2 of 6' &&
                el.getBoundingClientRect().height > 0,
            ),
          undefined,
          { polling: 'raf', timeout: 10000 },
        ),
        button(page, 'GO').click(),
      ]);
    } else await button(page, 'GO').click();
    if (i === 0 || i === 3)
      await button(page, 'Collect card').click({ timeout: 30000 });
    if (i === 0) {
      await button(page, 'Show me!').click();
      await expect(
        page.getByText('range(6) means: do it 6 times!'),
      ).toBeVisible();
      await audit(page);
      await button(page, 'Continue').click();
    }
    await expect(page.locator('#win-title')).toBeVisible({ timeout: 30000 });
    await button(page, i === 3 ? 'Map' : 'Next').click();
  }
});
test('every canyon station has touch-sized tiles and each Glitch shows the actual starter blocks', async ({
  page,
}) => {
  test.setTimeout(100000);
  await seedCanyon(page, 13);
  await island(page);
  await button(page, 'Skip journey').click();
  for (const [i, level] of loopCanyon.entries()) {
    if (level.starterSource) await holdClock(page);
    await canyonStop(page, i);
    if (level.starterSource) {
      await advanceTo(page, page.locator('[data-glitch=changed]'));
      await expect(page.locator('[data-glitch=changed] li')).toHaveCount(
        level.starterSource.split('\n').length,
      );
      await expect(
        page.locator('[data-glitch=changed] [data-icon=repeat]').first(),
      ).toBeVisible();
      await button(page, 'Skip Glitch').click();
      await page.clock.resume();
    }
    await expect
      .poll(async () =>
        Number(await page.locator('.world-view').getAttribute('data-tile')),
      )
      .toBeGreaterThanOrEqual(36);
    await button(page, 'Map').click();
  }
});
test('nested counts, railway ending, earned saving and downloadable winning canyon Python', async ({
  page,
}) => {
  test.setTimeout(120000);
  await seedCanyon(page, 12);
  await island(page);
  await button(page, 'Skip journey').click();
  await canyonStop(page, 12);
  const source = loopCanyon[12]!.referenceSolution.replace(
    'drop()\nwave()',
    'wave()\ndrop()',
  );
  await buildLoop(page, source);
  await Promise.all([
    page.waitForFunction(
      () => {
        const counts = Array.from(document.querySelectorAll('.loop-counter'));
        return (
          counts.length === 2 &&
          counts.every(
            (el, i) =>
              el.textContent === ['2 of 4', '1 of 4'][i] &&
              el.getBoundingClientRect().height > 0,
          )
        );
      },
      undefined,
      { polling: 'raf', timeout: 18000 },
    ),
    button(page, 'GO').click(),
  ]);
  await expect(button(page, 'Collect card')).toBeVisible({ timeout: 60000 });
  await holdClock(page);
  await button(page, 'Collect card').click({ timeout: 60000 });
  await advanceTo(page, page.locator('[data-cinema=ending]'));
  await expect(page.locator('[data-cinema=ending] h1')).toHaveCSS(
    'hyphens',
    'none',
  );
  await button(page, 'Next moment').click();
  await advanceTo(page, page.locator('[data-train]'));
  await auditHeldScene(page, page.locator('[data-cinema=ending] [data-train]'));
  await contrastPhases(page, '[data-cinema=ending] [data-train]', true);
  await button(page, 'Next moment').click();
  await advanceTo(page, page.locator('.lens-glint'));
  await contrastPhases(page, '[data-cinema=ending] .lens-glint', true);
  await button(page, 'Skip ending').click();
  await page.clock.resume();
  await button(page, 'See details').click();
  await quiz(page, false);
  await button(page, 'See details').click();
  await expect(button(page, "Tell us how it's going")).toBeVisible();
  await button(page, 'Map').click();
  await expect(page.locator('[data-train]')).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.trail-train')).toHaveCSS(
    'animation-name',
    'none',
  );
  await expect(page.locator('.turbine-blades').first()).toHaveCSS(
    'animation-name',
    'none',
  );
  await mapAction(page, 'Bolt’s brain');
  await expect(
    page.getByRole('button', { name: /Repeating.*Learned/ }),
  ).toBeVisible();
  await button(page, 'Notes').click();
  await page
    .locator('details')
    .filter({ hasText: '19 blocks' })
    .locator('summary')
    .click();
  await expect(
    page.getByText('You can use loops: one repeat block replaced 19 blocks.'),
  ).toBeVisible();
  const pending = page.waitForEvent('download');
  await button(page, 'Canyon code').click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe('bolt_canyon.py');
  expect(await readFile(await download.path(), 'utf8')).toContain(
    '# Your program\n' + source,
  );
});

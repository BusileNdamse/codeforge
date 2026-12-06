import { advanceTo, holdClock, visibleFrame } from '../e2e/playback-support';
import { test, expect, type Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { awakeningLab } from '@codeforge/content';
import { seedLab } from '../e2e/save-support';
import {
  openMap,
  button,
  mapAction,
  brief,
  start,
  build,
  executeSolution,
  discoveriesBeforeReward,
} from '../e2e/region-support';
import { teach, train, quiz, type Capture } from '../e2e/payoff-support';
import { recordReview } from './record-review';
const dir = resolve('../../evidence/step-08d');
test.describe.configure({ mode: 'parallel' });
async function ending(page: Page, shot: Capture, film = false) {
  await expect(button(page, 'Collect card')).toBeVisible({ timeout: 20000 });
  if (!film) await holdClock(page);
  await button(page, 'Collect card').click();
  for (const i of [0, 1]) {
    const cue = '[data-ending="' + i + '"]';
    if (film) await visibleFrame(page, cue);
    else await advanceTo(page, page.locator(cue));
    await page.waitForTimeout(film ? 1800 : 500);
    await shot('ending-' + (i + 1));
    if (!film) await button(page, 'Next moment').click();
  }
  if (!film) await advanceTo(page, page.locator('[data-lesson=intro]'));
  await teach(page, shot);
  for (const i of [3, 4]) {
    const cue = '[data-ending="' + i + '"]';
    if (film) await visibleFrame(page, cue);
    else await advanceTo(page, page.locator(cue));
    await page.waitForTimeout(film ? 1700 : 600);
    await shot('ending-' + (i + 1));
    if (!film) await button(page, i === 4 ? 'Continue' : 'Next moment').click();
  }
  if (!film) await page.clock.resume();
  await expect(
    page.getByRole('heading', { name: 'What you can do now' }),
  ).toBeVisible();
  await expect(page.locator('.proof-list')).toContainText(
    /You can read real Python:.*move\(\)/,
  );
  await shot('skills');
}
for (const phone of [true, false])
  test(
    (phone ? 'phone' : 'desktop') + ' captures the payoff and the certificate',
    async ({ page }) => {
      test.setTimeout(180000);
      await page.clock.install();
      const device = phone ? 'phone' : 'desktop';
      await mkdir(dir, { recursive: true });
      await page.setViewportSize(
        phone ? { width: 390, height: 844 } : { width: 1280, height: 800 },
      );
      const shot = (id: string) =>
        page.screenshot({ path: join(dir, device + '-' + id + '.png') });
      await openMap(page);
      await expect(page.locator('.machine-window')).toHaveCount(13);
      await shot('map');
      if (phone) {
        await button(page, 'Menu').click();
        await shot('menu');
      }
      await seedLab(page, ['lab-06', 'lab-09', 'lab-12']);
      await brief(page, 3);
      await start(page);
      await button(page, 'Guess').click();
      await button(page, 'Add move').click();
      await button(page, 'GO').click();
      await expect(page.locator('.pick-grid')).toBeVisible();
      await shot('predict-before');
      await button(page, 'Column 2, row 1').click();
      await expect(
        page.getByText('You read my plan like a computer!'),
      ).toBeVisible();
      await shot('predict-after');
      await button(page, 'Guess').click();
      await button(page, 'Map').click();
      for (const i of [5, 8, 11]) {
        await brief(page, i);
        await expect(button(page, 'Start')).toBeVisible();
        await holdClock(page);
        await button(page, 'Start').click();
        await advanceTo(page, page.locator('[data-glitch=original]'));
        await shot(awakeningLab[i]!.id + '-original');
        await advanceTo(page, page.locator('[data-glitch=changed]'));
        await shot(awakeningLab[i]!.id + '-changed');
        await advanceTo(page, page.locator('.mission-player'));
        await executeSolution(page, i);
        await advanceTo(page, page.locator('.bug-caught'), 16000);
        await shot(awakeningLab[i]!.id + '-caught');
        await page.clock.resume();
        await discoveriesBeforeReward(page);
        await button(page, 'Map').click();
      }
      await mapAction(page, 'Bolt’s bay');
      await button(page, 'Skills').click();
      await page
        .locator('summary')
        .filter({ hasText: 'Bugs caught · 3' })
        .click();
      await expect(page.locator('.glitch-jar')).toHaveCount(3);
      await shot('bug-jars');
      await button(page, 'Map').click();
      await brief(page, 12);
      await start(page);
      await button(page, 'Code').click();
      await executeSolution(page, 12, 'wave()\n');
      await ending(page, shot);
      await button(page, 'Certificate').click();
      await expect(button(page, 'Save image')).toBeEnabled();
      await shot('certificate');
      const file = page.waitForEvent('download');
      await button(page, 'Save image').click();
      await (await file).saveAs(join(dir, device + '-certificate-export.png'));
      await button(page, 'Back to skills').click();
      await button(page, 'Continue to reward').click();
      await button(page, 'Map').click();
      await mapAction(page, 'Bolt’s bay');
      await button(page, 'Real robots').click();
      await button(page, 'Face recognition').click();
      await expect(page.locator('[data-card=faces]')).toBeVisible();
      await shot('face-recognition-card');
      await button(page, 'Back to gallery').click();
      await button(page, 'Back to bay').click();
      await button(page, 'Bolt’s brain').click();
      await page
        .getByRole('button', { name: /Learning Learning Peaks/ })
        .click();
      await page.locator('summary').filter({ hasText: 'See more' }).click();
      await button(page, 'Teach Bolt again').click();
      await button(page, 'Start teaching').click();
      await train(page, true);
      await shot('mislabel-rule');
      await quiz(page, false, true, (name) =>
        name === 'test-2-reveal'
          ? shot('mislabel-yellow-ball')
          : Promise.resolve(),
      );
      await shot('teach-again');
    },
  );
test('record the boss run and the complete interactive payoff with sound', async ({
  browser,
  baseURL,
}) => {
  test.setTimeout(160000);
  await recordReview(
    browser,
    baseURL!,
    dir,
    'payoff.webm',
    async (page, clips) => {
      await seedLab(page);
      await brief(page, 12);
      await start(page);
      await button(page, 'Code').click();
      await build(page, awakeningLab[12]!.referenceSolution);
      const began = Date.now();
      await button(page, 'GO').click();
      await ending(page, () => page.waitForTimeout(780), true);
      await page.waitForTimeout(1200);
      clips.push([began, Date.now()]);
    },
  );
});

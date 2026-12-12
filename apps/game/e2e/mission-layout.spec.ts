import { atLayoutSizes } from './layout-sizes';
import { env } from 'node:process';
import { checkControlLabels, splitWords } from './control-labels';
import { checkWinBudget, checkWinControls } from './win-budget';
import {
  button,
  openMap,
  brief,
  start,
  discoveriesBeforeReward,
} from './region-support';
import AxeBuilder from '@axe-core/playwright';
import { enterMission } from './enter-mission';
import { expect, test } from '@playwright/test';
import {
  automationFactory,
  factoryPractice,
} from '@codeforge/content/automation-factory';
import { awakeningLab } from '@codeforge/content';
import { loopCanyon } from '@codeforge/content/loop-canyon';
import { practicePuzzles } from '@codeforge/content/practice';
import {
  sensorGrove,
  grovePractice,
  groveReviews,
} from '@codeforge/content/sensor-grove';
import { fakeVoice, layoutFonts } from './reach-support';
test.describe.configure({ mode: 'parallel' });
test.use({ viewport: { width: 390, height: 844 } });
for (const [label, levels] of [
  ['Awakening Lab', awakeningLab],
  ['Loop Canyon', loopCanyon],
  ['Automation Factory', automationFactory],
  ['Factory practice', factoryPractice],
  ['Sensor Grove', sensorGrove],
  ...(['awakening-lab', 'loop-canyon'] as const).flatMap((region) =>
    (['easier', 'review'] as const).map(
      (kind) =>
        [
          region + ' ' + kind,
          practicePuzzles.filter(
            (level) => level.kind === kind && level.region === region,
          ),
        ] as const,
    ),
  ),
  ['Grove practice', sensorGrove.map(grovePractice)],
  ['Grove reviews', groveReviews],
] as const) {
  // Each mission visits twelve layouts with Linux fonts. Keep each group
  // short enough to use Playwright's ordinary scenario timeout on CI.
  for (let start = 0; start < levels.length; start += 4) {
    const batch = levels.slice(start, start + 4);
    test(
      label +
        ' cards and plans stay within the reading budget · ' +
        batch[0]!.id,
      async ({ page }, info) => {
        await layoutFonts(page, info.project.name === 'wide-font');
        for (const level of batch) {
          await test.step(level.id, async () => {
            await page.goto(
              'http://127.0.0.1:5179/e2e/fixtures/mission.html?id=' + level.id,
            );
            const rows = page.locator('.mission-card li');
            await expect(rows.first()).toBeVisible();
            expect(await rows.count()).toBeLessThanOrEqual(3);
            for (const row of await rows.all()) {
              expect(
                (await row.innerText()).trim().split(/\s+/).length,
              ).toBeLessThanOrEqual(5);
              await expect(row.locator('svg')).toBeVisible();
            }
            await checkControlLabels(page);
            if (
              level.region === 'automation-factory' &&
              env.CODEFORGE_LINUX_FONTS === '1'
            )
              await atLayoutSizes(page, async (size) => {
                expect(
                  await splitWords(page),
                  level.id + ' card ' + size,
                ).toEqual([]);
              });
            await enterMission(page);
            await expect(page.locator('.world-view canvas')).toBeVisible();
            await expect(page.locator('.bolt-speech:visible p')).toHaveCount(1);
            await checkControlLabels(page);
            async function checkPlanBudget(size: string) {
              if (level.region === 'automation-factory')
                expect(
                  await splitWords(page),
                  level.id + ' plan ' + size,
                ).toEqual([]);
              const words = await page.locator('main').evaluate((root) => {
                const walker = document.createTreeWalker(
                  root,
                  NodeFilter.SHOW_TEXT,
                );
                const visible = [];
                while (walker.nextNode()) {
                  const n = walker.currentNode,
                    el = n.parentElement;
                  if (
                    !el ||
                    el.closest(
                      '.location-trail,.plan-count,.sr-only,.goal-list,.palette,.block-name,.stepper,.else-label,.instant-command,.mission-pattern',
                    )
                  )
                    continue;
                  const control = el.closest('button');
                  if (
                    control &&
                    (control.innerText.match(/[\p{L}]+(?:[’'-][\p{L}]+)*/gu)
                      ?.length ?? 0) <= 2
                  )
                    continue;
                  const range = document.createRange();
                  range.selectNodeContents(n);
                  if (
                    !el.getClientRects().length ||
                    getComputedStyle(el).visibility === 'hidden'
                  )
                    continue;
                  const rect = range.getBoundingClientRect();
                  if (
                    rect.width &&
                    rect.height &&
                    rect.bottom > 0 &&
                    rect.top < innerHeight &&
                    rect.right > 0 &&
                    rect.left < innerWidth
                  )
                    visible.push(
                      ...(n.textContent?.match(
                        /[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu,
                      ) ?? []),
                    );
                }
                return visible;
              });
              expect(
                words.length,
                level.id + ' ' + size + ' ' + words.join(' '),
              ).toBeLessThanOrEqual(15);
            }
            if (env.CODEFORGE_LINUX_FONTS === '1')
              await atLayoutSizes(page, checkPlanBudget);
            else await checkPlanBudget('390×844');
          });
        }
      },
    );
  }
}

test('the celebration reading budget, stars, reward details and actual Python', async ({
  page,
}, info) => {
  await layoutFonts(page, info.project.name === 'wide-font');
  await openMap(page);
  await brief(page, 0);
  await start(page);
  await button(page, 'Hint').click();
  await button(page, 'Done').click();
  await button(page, 'wave').click();
  await discoveriesBeforeReward(page);
  const win = page.locator('.success-overlay');
  await checkControlLabels(page);
  await checkWinBudget(win);
  if (env.CODEFORGE_LINUX_FONTS === '1')
    await atLayoutSizes(page, () => checkWinBudget(win));
  await expect(button(page, 'Next')).toBeFocused();
  expect(
    await win
      .locator('h1')
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
  ).toBeGreaterThanOrEqual(48);
  const stars = win.locator('.prize-stars button');
  for (const star of await stars.all()) {
    await expect(star).toBeInViewport({ ratio: 1 });
    expect((await star.boundingBox())!.width).toBeGreaterThanOrEqual(64);
    await star.click();
    const reason = (await star.getAttribute('aria-label'))!.split(' — ')[1]!;
    await expect(win.getByRole('status')).toHaveText(reason);
    await checkWinBudget(win);
  }
  expect((await stars.nth(1).boundingBox())!.width).toBeGreaterThan(
    (await stars.first().boundingBox())!.width,
  );
  await expect(stars.nth(2)).toHaveAccessibleName('Not earned — No hints');
  await button(page, 'See details').click();
  const sheet = page.locator('.win-details');
  await expect(sheet.getByText('Not earned — No hints')).toBeVisible();
  await expect(sheet.locator('code')).toHaveText('wave()');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(button(page, 'See details')).toBeFocused();
});

for (const region of [
  awakeningLab,
  loopCanyon,
  sensorGrove,
  automationFactory,
]) {
  test(
    region[0]!.region + ' win titles clear both top controls',
    async ({ page }, info) => {
      test.setTimeout(120000);
      await fakeVoice(page, true);
      await layoutFonts(page, info.project.name === 'wide-font');
      for (const level of region) {
        await page.goto(
          'http://127.0.0.1:5179/e2e/fixtures/mission.html?win&id=' + level.id,
        );
        const win = page.locator('.success-overlay');
        await expect(win.locator('.skip-reading')).toBeVisible();
        await atLayoutSizes(page, (size) =>
          test.step(level.id + ' ' + size, () => checkWinControls(win)),
        );
      }
    },
  );
}

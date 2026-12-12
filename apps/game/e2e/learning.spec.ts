import { fakeVoice } from './reach-support';
import { clearPlan } from './region-support';
import { enterMission } from './enter-mission';
import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { practicePuzzles } from '@codeforge/content/practice';
import { loopCanyon } from '@codeforge/content/loop-canyon';
import {
  button,
  brief,
  build,
  solve,
  mapAction,
  discoveriesBeforeReward,
} from './region-support';
import { island, canyonStop, buildLoop, seedCanyon } from './canyon-support';
import { seedLab } from './save-support';
import { gate } from './playtest-support';
import {
  auditLearning,
  calendar,
  captureLearning,
  seedReviews,
  saveLearningVideo,
} from './learning-support';
import type { Saves } from '../src/save/saves';
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await calendar(page, 1);
});
test.beforeEach(async ({ page }) => {
  await fakeVoice(page);
});
test('turn mastery schedules and rotates maintenance, pays once and resets after an unsuccessful visit', async ({
  page,
}) => {
  test.setTimeout(90000);
  await seedLab(page);
  for (let i = 0; i < 2; i++) {
    await brief(page, 4);
    await solve(page, 4);
    await button(page, 'Map').click();
  }
  await expect(button(page, 'Try maintenance mission')).toHaveCount(0);
  await calendar(page, 3);
  await expect(
    button(page, 'Try maintenance mission').locator('svg'),
  ).toBeVisible();
  await captureLearning(page, 'lab-maintenance');
  await auditLearning(page);
  await button(page, 'Try maintenance mission').click();
  await enterMission(page);
  await expect(
    page.getByRole('heading', { name: 'Turn towards the gears' }),
  ).toBeVisible();
  await auditLearning(page);
  await build(
    page,
    practicePuzzles.find((l) => l.id === 'review-turn-1')!.referenceSolution,
  );
  await button(page, 'GO').click();
  await expect(page.getByText('5 credits', { exact: true })).toBeVisible();
  await auditLearning(page);
  await expect(button(page, 'Next')).toBeFocused();
  await expect(button(page, 'Next')).toBeInViewport({ ratio: 1 });
  await button(page, 'Next').click();
  await calendar(page, 9);
  await expect(button(page, 'Try maintenance mission')).toHaveCount(0);
  await calendar(page, 10);
  await button(page, 'Try maintenance mission').click();
  await enterMission(page);
  await expect(
    page.getByRole('heading', { name: 'Turn towards the switch' }),
  ).toBeVisible();
  await button(page, 'Add turn left').click();
  await button(page, 'GO').click();
  await expect(page.locator('.world-view')).toHaveAttribute(
    'data-outcome',
    'incomplete',
  );
  await button(page, 'GO').click();
  await expect(page.locator('.world-view')).toHaveAttribute(
    'data-outcome',
    'incomplete',
  );
  await button(page, 'Map').click();
  await calendar(page, 11);
  await expect(button(page, 'Try maintenance mission')).toHaveCount(0);
  await calendar(page, 12);
  await expect(button(page, 'Try maintenance mission')).toBeVisible();
  await mapAction(page, 'Grown-up area');
  await gate(page);
  const table = page.getByRole('table', { name: 'Concept mastery' });
  await expect(table.getByRole('row')).toHaveCount(15);
  for (const name of ['Routines', 'Number slots'])
    await expect(
      table.getByRole('rowheader', { name, exact: true }),
    ).toBeVisible();
  await expect(
    table.getByRole('rowheader', { name: 'Decisions' }),
  ).toBeVisible();
  await expect(
    table.getByRole('rowheader', { name: 'Checking again' }),
  ).toBeVisible();
  await expect(
    table.getByRole('row').filter({ hasText: 'Turning' }),
  ).toContainText('4');
  await table.scrollIntoViewIfNeeded();
  await captureLearning(page, 'grown-learning');
  await auditLearning(page);
  const json = page.waitForEvent('download');
  await button(page, 'Export JSON').click();
  const results = JSON.parse(
    await readFile(await (await json).path(), 'utf8'),
  ) as Awaited<ReturnType<Saves['results']>>;
  expect(results.reviews[0]!.data.history.map((v) => v.outcome)).toEqual([
    'success',
    'failed',
  ]);
  expect(results.reviews[0]!.data.schedule.turn?.due).toBe('2026-12-12');
  expect(results.mastery[0]!.data.values.turn.observations).toBe(4);
  expect(results.reflections[0]!.data).toEqual([]);
  const csv = page.waitForEvent('download');
  await button(page, 'Export mastery CSV').click();
  expect(await readFile(await (await csv).path(), 'utf8')).toContain(',turn,');
  await saveLearningVideo(page, 'lab-maintenance');
});
test('both islands show due work, and two visits use the shared daily allowance', async ({
  page,
}) => {
  await seedCanyon(page, 13);
  await seedReviews(page, ['turn', 'carry', 'loop.repeat']);
  await expect(page.locator('.atlas-sky')).toBeVisible();
  await expect(
    page.getByRole('img', { name: 'Maintenance mission available' }),
  ).toHaveCount(2);
  await captureLearning(page, 'sky-wrench');
  await auditLearning(page);
  await page
    .getByRole('button', { name: /Loop Canyon/ })
    .filter({ hasNotText: 'Sensor Grove' })
    .click();
  await button(page, 'Skip journey').click();
  await expect(
    button(page, 'Try maintenance mission').locator('svg'),
  ).toBeVisible();
  await captureLearning(page, 'canyon-maintenance');
  await auditLearning(page);
  await button(page, 'Try maintenance mission').click();
  await enterMission(page);
  await button(page, 'Map').click();
  await button(page, 'Sky map').click();
  await page.getByRole('button', { name: /Forge Lab/ }).click();
  await button(page, 'Try maintenance mission').click();
  await enterMission(page);
  await button(page, 'Map').click();
  await expect(button(page, 'Try maintenance mission')).toHaveCount(0);
  await button(page, 'Sky map').click();
  await expect(
    page.getByRole('img', { name: 'Maintenance mission available' }),
  ).toHaveCount(0);
});
for (const canyon of [false, true])
  test(
    'smaller practice preserves the plan and pays no campaign reward in ' +
      (canyon ? 'can-06' : 'lab-04'),
    async ({ page }) => {
      test.setTimeout(65000);
      if (canyon) {
        await seedCanyon(page, 13);
        await island(page);
        await button(page, 'Skip journey').click();
        await canyonStop(page, 5);
      } else {
        await seedLab(page);
        await brief(page, 3);
        await enterMission(page);
      }
      await button(page, 'Add move').click();
      const row = page.getByRole('treeitem');
      const id = await row.getAttribute('data-id');
      await button(page, 'GO').click();
      await expect(page.locator('.world-view')).toHaveAttribute(
        'data-outcome',
        'incomplete',
      );
      await button(page, 'Try again').click();
      await button(page, 'Add turn right').click();
      await button(page, 'GO').click();
      const accept = button(page, 'Try an easier one');
      if (canyon)
        await expect(page.locator('.board-toast')).toContainText('Not yet:');
      else
        await expect(page.locator('.mistake-card strong')).toHaveText(
          'Count the tiles still ahead.',
        );
      await expect(accept).toHaveCount(0);
      await button(page, 'Try again').click();
      await button(page, 'Add move').click();
      await button(page, 'GO').click();
      await expect(accept).toBeVisible();
      await captureLearning(page, 'smaller-' + (canyon ? 'canyon' : 'lab'));
      await auditLearning(page);
      await accept.click();
      await enterMission(page);
      const variant = practicePuzzles.find(
        (l) => l.id === (canyon ? 'can-06-small' : 'lab-04-small'),
      )!;
      await expect(
        page.getByRole('heading', { name: variant.messages!.title! }),
      ).toBeVisible();
      await auditLearning(page);
      await buildLoop(page, variant.referenceSolution);
      await button(page, 'GO').click();
      await expect(
        page.getByText('Nice! Now try the full mission'),
      ).toBeVisible();
      await expect(
        page.locator('.success-overlay').getByText(/credits|stars/i),
      ).toHaveCount(0);
      await expect(button(page, 'Next')).toBeFocused();
      await expect(button(page, 'Next')).toBeInViewport({ ratio: 1 });
      await button(page, 'Next').click();
      await expect(row.first()).toHaveAttribute('data-id', id!);
      await expect(accept).toHaveCount(0);
      await button(page, 'Map').click();
    },
  );
for (const canyon of [false, true])
  test(
    'chapter feelings, skip and first learned cards in ' +
      (canyon ? 'Loop Canyon' : 'Awakening Lab'),
    async ({ page }) => {
      test.setTimeout(100000);
      const begin = async (index: number) => {
        if (canyon) {
          await canyonStop(page, index);
          await buildLoop(page, loopCanyon[index]!.referenceSolution);
          await button(page, 'GO').click();
          await discoveriesBeforeReward(page);
        } else {
          await brief(page, index);
          await solve(page, index);
        }
      };
      if (canyon) {
        await seedCanyon(page, 12, true, ['can-04', 'can-08']);
        await island(page);
        await button(page, 'Skip journey').click();
      } else await seedLab(page, ['lab-04', 'lab-08']);
      await begin(3);
      await button(page, 'See details').click();
      const learned = page.getByRole('heading', {
        name: 'What you just learned',
      });
      await expect(learned).toBeVisible();
      await learned.scrollIntoViewIfNeeded();
      await captureLearning(page, 'learned-' + (canyon ? 'canyon' : 'lab'));
      const feel = page.getByRole('heading', { name: 'How did that feel?' });
      await feel.scrollIntoViewIfNeeded();
      await captureLearning(page, 'reflection-' + (canyon ? 'canyon' : 'lab'));
      await auditLearning(page);
      await button(page, 'good').click();
      const tricky = page.getByRole('heading', { name: 'What was tricky?' });
      await tricky.scrollIntoViewIfNeeded();
      await captureLearning(page, 'tricky-' + (canyon ? 'canyon' : 'lab'));
      await auditLearning(page);
      await button(page, canyon ? 'choosing the count' : 'turning').click();
      await button(page, 'Map').click();
      await begin(3);
      await button(page, 'See details').click();
      await expect(learned).toHaveCount(0);
      await expect(feel).toHaveCount(0);
      await button(page, 'Map').click();
      if (canyon) {
        await canyonStop(page, 7);
        await button(page, 'Skip Glitch').click();
        await clearPlan(page);
        await buildLoop(page, loopCanyon[7]!.referenceSolution);
        await button(page, 'GO').click();
        await discoveriesBeforeReward(page);
      } else {
        await brief(page, 7);
        await enterMission(page);
        await solve(page, 7);
      }
      await button(page, 'See details').click();
      await button(page, 'Skip reflection').click();
      await expect(feel).toHaveCount(0);
      await button(page, 'Map').click();
      await mapAction(page, 'Bolt’s bay');
      await button(page, 'Skills').click();
      await page
        .locator('summary')
        .filter({ hasText: 'Learned skills' })
        .click();
      await expect(
        page.getByRole('heading', { name: 'Things Bolt learned' }),
      ).toBeVisible();
      await auditLearning(page);
      await button(page, 'Map').click();
      await mapAction(page, 'Grown-up area');
      await gate(page);
      const json = page.waitForEvent('download');
      await button(page, 'Export JSON').click();
      const data = JSON.parse(
        await readFile(await (await json).path(), 'utf8'),
      ) as Awaited<ReturnType<Saves['results']>>;
      const prefix = canyon ? 'can-' : 'lab-';
      expect(data.reflections[0]!.data).toEqual([
        expect.objectContaining({
          levelId: prefix + '04',
          face: 'good',
          tricky: canyon ? 'choosing the count' : 'turning',
        }),
        { levelId: prefix + '08', at: expect.any(Number) },
      ]);
    },
  );

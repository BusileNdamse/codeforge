import { advanceTo, holdClock } from './playback-support';
import { fakeVoice } from './reach-support';
import { expect, test } from '@playwright/test';
import { env } from 'node:process';
import { awakeningLab } from '@codeforge/content';
import { seedLab } from './save-support';
import {
  button,
  brief,
  start,
  build,
  clearPlan,
  discoveriesBeforeReward,
  mapAction,
} from './region-support';
import { gate } from './playtest-support';
test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });

test.beforeEach(async ({ page }) => {
  await fakeVoice(page);
});
test('the hand sign, a longer working plan and its star explanation', async ({
  page,
}) => {
  await seedLab(page, ['lab-03']);
  await brief(page, 2);
  await start(page);
  await button(page, 'Add wave').click();
  await button(page, 'GO').click();
  const status = page.locator('.missing-goal');
  await expect(status).toHaveText('Not yet: Wave at the ring.');
  await expect(status).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.goal-list [data-missing=true]')).toHaveCount(1);
  if (env.CODEFORGE_PLAYTEST_EVIDENCE)
    await page.screenshot({
      path: '../../docs/screenshots/step-12-2/not-finished.png',
    });
  for (let i = 1; i < 8; i++) await button(page, 'Add wave').click();
  await button(page, 'Keep building a longer plan').click();
  await build(page, awakeningLab[2]!.referenceSolution);
  await button(page, 'GO').click();
  await discoveriesBeforeReward(page);
  await expect(page.getByRole('group', { name: '2 of 3 stars' })).toBeVisible();
  await button(page, 'See details').click();
  await expect(
    page.getByText('Use 4 blocks or fewer to earn the short-plan star.'),
  ).toBeVisible();
});

test('Step alone completes a repaired debugging mission', async ({ page }) => {
  await seedLab(page, ['lab-06']);
  await brief(page, 5);
  await start(page);
  await button(page, 'Skip Glitch').click();
  await clearPlan(page);
  const solution = awakeningLab[5]!.referenceSolution;
  await build(page, solution);
  const step = button(page, 'Step');
  for (let i = 0; i < solution.split('\n').length; i++) await step.click();
  await discoveriesBeforeReward(page);
  await expect(page.locator('.success-overlay .go')).toBeFocused();
});
test('running the generator ticks goals and records a boss solve', async ({
  page,
}) => {
  await seedLab(page);
  await brief(page, 12);
  await start(page);
  await build(page, awakeningLab[12]!.referenceSolution);
  await page.clock.install();
  await holdClock(page);
  const checklist = page.locator('.goal-list');
  await expect(checklist.locator('[data-met=true]')).toHaveCount(0);
  await button(page, 'GO').click();
  await advanceTo(page, checklist.locator('[data-met=true]').first());
  await expect(checklist.locator('[data-met=true]')).toHaveCount(1);
  if (env.CODEFORGE_PLAYTEST_EVIDENCE)
    await page.screenshot({
      path: '../../docs/screenshots/step-12-2/mid-run.png',
    });
  if (env.CODEFORGE_GROVE_EVIDENCE)
    await page.screenshot({
      path: '../../docs/screenshots/step-13a/checklist-after.png',
    });
  await advanceTo(page, page.locator('.completion-strip'));
  await page.clock.resume();
  await expect(page.locator('.completion-strip')).toBeInViewport({ ratio: 1 });
  await discoveriesBeforeReward(page);
  await expect(page.locator('.success-overlay .go')).toBeFocused();
});

test('the grown-up action copies and offers the selected player summary using the device share sheet', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: (text: string) => {
          document.body.dataset.copied = text;
          return Promise.resolve();
        },
      },
    });
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: ({ text }: { text: string }) => {
        document.body.dataset.shared = text;
        return Promise.resolve();
      },
    });
  });
  await seedLab(page);
  await mapAction(page, 'Grown-up area');
  await gate(page);
  await expect(page.locator('body')).not.toHaveAttribute('data-shared', /.+/);
  await button(page, 'Copy summary for WhatsApp').click();
  await expect(page.locator('body')).toHaveAttribute(
    'data-copied',
    /Bright Fox/,
  );
  expect(await page.locator('body').getAttribute('data-shared')).toBe(
    await page.locator('body').getAttribute('data-copied'),
  );
});

test('a phone without clipboard or sharing offers the selected summary for manual copying', async ({
  page,
}) => {
  await page.addInitScript(() => {
    for (const key of ['share', 'clipboard'])
      Object.defineProperty(navigator, key, {
        configurable: true,
        value: undefined,
      });
  });
  await seedLab(page);
  await mapAction(page, 'Grown-up area');
  await gate(page);
  await button(page, 'Copy summary for WhatsApp').click();
  const summary = page.getByRole('textbox', { name: 'Player summary' });
  await expect(summary).toHaveValue(/CodeForge playtest · Bright Fox/);
  await summary.focus();
  expect(
    await summary.evaluate((node) => {
      const field = node as HTMLTextAreaElement;
      return (
        field.selectionStart === 0 && field.selectionEnd === field.value.length
      );
    }),
  ).toBe(true);
});

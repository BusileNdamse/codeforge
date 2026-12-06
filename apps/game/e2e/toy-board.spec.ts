import { enterMission } from './enter-mission';
import { expect, test, type Page } from '@playwright/test';
import { advanceTo, holdClock } from './playback-support';
import { button, brief, start, openMap, mapAction } from './region-support';

test.use({ viewport: { width: 390, height: 844 } });
async function open(page: Page, id: string) {
  await page.goto('http://127.0.0.1:5179/e2e/fixtures/mission.html?id=' + id);
  await enterMission(page);
}
test('Auto changes the same board on edit, GO and retry, retaining the stopped trail', async ({
  page,
}) => {
  await page.clock.install();
  await open(page, 'lab-03');
  await holdClock(page);
  const board = page.locator('.toy-surface');
  await expect(board).toHaveAttribute('data-blend', '1');
  await button(page, 'Add move').click();
  await page.clock.runFor(304);
  const between = Number(await board.getAttribute('data-blend'));
  expect(between).toBeGreaterThan(0);
  expect(between).toBeLessThan(1);
  await page.clock.runFor(320);
  await expect(board).toHaveAttribute('data-blend', '0');
  await button(page, 'GO').click();
  await page.clock.runFor(240);
  const returning = Number(await board.getAttribute('data-blend'));
  expect(returning).toBeGreaterThan(0);
  expect(returning).toBeLessThan(1);
  await expect(board).not.toHaveAttribute('data-action', 'move_forward');
  await page.clock.runFor(1200);
  await expect(board).toHaveAttribute('data-outcome', 'incomplete');
  await expect(board).toHaveAttribute('data-blend', '1');
  await button(page, 'Try again').click();
  await page.clock.runFor(640);
  await expect(board).toHaveAttribute('data-blend', '0');
  expect(Number(await board.getAttribute('data-footprints'))).toBeGreaterThan(
    0,
  );
});
test('reduced motion switches immediately, and pinned views keep their goal overlays and chunk numbers', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'can-04');
  const board = page.locator('.toy-surface');
  for (const view of ['simple', 'toy'] as const) {
    await button(page, 'Settings').click();
    await page.getByLabel('Board view').selectOption(view);
    await button(page, 'Done').click();
    await expect(board).toHaveAttribute(
      'data-blend',
      view === 'simple' ? '0' : '1',
    );
    await page.locator('.goal-list button').first().click();
    await expect(board.locator('.target-pulse').first()).toBeInViewport();
    await expect(board.locator('[data-chunk]')).toHaveText(['1', '2', '3']);
    await button(page, 'Add move').click();
    await expect(board).toHaveAttribute('data-view', view);
  }
});

test('a hidden tab holds playback and resumes at the same move', async ({
  page,
}) => {
  await page.clock.install();
  await open(page, 'lab-03');
  await holdClock(page);
  await button(page, 'Add move').click();
  await button(page, 'GO').click();
  await page.clock.runFor(120);
  const board = page.locator('.toy-surface'),
    frame = await board.getAttribute('data-frame-index');
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      value: true,
    });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.clock.runFor(2200);
  await expect(board).toHaveAttribute('data-frame-index', frame!);
  await expect(board).toHaveAttribute('data-outcome', 'pending');
  await page.evaluate(() => {
    Reflect.deleteProperty(document, 'hidden');
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.clock.runFor(1200);
  await expect(board).toHaveAttribute('data-outcome', 'incomplete');
});
test('the selected player keeps the board view after reloading', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openMap(page);
  await mapAction(page, 'Settings');
  await page.getByLabel('Board view').selectOption('simple');
  await button(page, 'Back to map').click();
  await page.reload();
  await openMap(page);
  await brief(page, 0);
  await start(page);
  await expect(page.locator('.toy-surface')).toHaveAttribute('data-blend', '0');
  await button(page, 'Settings').click();
  await expect(page.getByLabel('Board view')).toHaveValue('simple');
});

for (const reduced of [false, true]) {
  test(
    'the generator camera ' +
      (reduced
        ? 'keeps the full model for reduced motion'
        : 'follows Bolt and returns to the whole room'),
    async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 740 });
      await page.emulateMedia({
        reducedMotion: reduced ? 'reduce' : 'no-preference',
      });
      await page.clock.install();
      await page.goto(
        'http://127.0.0.1:5179/e2e/fixtures/mission.html?id=lab-boss&solution=1',
      );
      await enterMission(page);
      await holdClock(page);
      await page.clock.runFor(1000);
      const board = page.locator('.toy-surface'),
        tile = async () => Number(await board.getAttribute('data-tile'));
      const whole = await tile();
      await button(page, 'GO').click();
      await advanceTo(
        page,
        board.and(page.locator('[data-action=pick_up][data-batteries="1"]')),
      );
      const ratio = (await tile()) / whole;
      if (reduced) expect(ratio).toBeCloseTo(1, 1);
      else {
        expect(ratio).toBeGreaterThan(1.27);
        expect(ratio).toBeLessThan(1.61);
      }
      await advanceTo(page, board.and(page.locator('[data-outcome=success]')));
      await page.clock.runFor(1000);
      expect((await tile()) / whole).toBeCloseTo(1, 1);
    },
  );
}

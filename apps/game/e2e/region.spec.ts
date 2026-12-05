import { env } from 'node:process';
import { wideFont } from './reach-support';
import { advanceTo, holdClock } from './playback-support';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {
  openMap,
  brief,
  start,
  solve,
  button,
  reachBriefing,
  discoveriesBeforeReward,
} from './region-support';
test.beforeEach(async ({ page }, info) => {
  if (info.project.name === 'wide-font' || env.CODEFORGE_WIDE_FONT)
    await wideFont(page);
});
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
test('three missions earn stars and unlock the next tile; locked stops cannot open', async ({
  page,
}) => {
  await page.clock.install();
  await openMap(page);
  const rectangles = await page.locator('.room-door').evaluateAll((tiles) =>
    tiles.map((tile) => {
      const rect = tile.getBoundingClientRect();
      return {
        top: rect.top,
        bottom: rect.bottom,
        left: rect.left,
        right: rect.right,
      };
    }),
  );
  for (const [i, tile] of rectangles.entries()) {
    expect(tile.left).toBeGreaterThanOrEqual(0);
    expect(tile.right).toBeLessThanOrEqual(390);
    if (i && tile.top === rectangles[i - 1]!.top)
      expect(tile.left).toBeGreaterThan(rectangles[i - 1]!.right);
    else if (i) expect(tile.top).toBeGreaterThan(rectangles[i - 1]!.bottom);
  }
  const locked = page.locator('[data-level=lab-02]');
  await expect(locked).toContainText('Locked');
  await expect(locked.getByRole('button')).toHaveAttribute(
    'aria-disabled',
    'true',
  );
  await locked.getByRole('button').focus();
  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('heading', { name: 'Awakening Lab' }),
  ).toBeVisible();
  await expect(
    page.locator('button').filter({ hasText: 'Workshop (preview)' }),
  ).toHaveCount(0);
  for (let i = 0; i < 3; i++) {
    await brief(page, i);
    await start(page);
    const seq = [['wave'], ['move', 'move'], ['move', 'move', 'move', 'wave']][
      i
    ]!;
    for (const [j, cmd] of seq.entries()) {
      if (j === seq.length - 1) await holdClock(page);
      await button(page, (i < 2 ? '' : 'Add ') + cmd).tap();
    }
    if (i === 2) await button(page, 'GO').tap();
    await advanceTo(page, page.locator('.repair-skip'));
    await page.locator('.repair-skip').tap();
    await page.clock.resume();
    await discoveriesBeforeReward(page);
    await expect(page.getByRole('img', { name: '3 of 3 stars' })).toBeVisible();
    await button(page, 'Map').tap();
    await expect(
      page.locator('.floor-grid li').nth(i).getByRole('img'),
    ).toHaveAccessibleName('3 of 3 stars');
    await expect(
      page
        .locator('.floor-grid li')
        .nth(i + 1)
        .getByRole('button'),
    ).toBeEnabled();
  }
  await openMap(page);
  await expect(locked).toContainText('Replay');
});
test('extra blocks earn two stars and an efficient replay improves the best score', async ({
  page,
}) => {
  await reachBriefing(page, 3);
  await start(page);
  await solve(page, 3, 'wave()\n');
  await expect(page.getByRole('img', { name: '2 of 3 stars' })).toBeVisible();
  await button(page, 'Try for more stars').click();
  await solve(page, 3);
  await expect(page.getByRole('img', { name: '3 of 3 stars' })).toBeVisible();
  await button(page, 'Map').click();
  await expect(page.locator('[data-level=lab-04]')).toContainText('Replay');
});
test('hints highlight an incomplete run, copy ghost blocks and cost the independent star', async ({
  page,
}) => {
  await reachBriefing(page, 2);
  await start(page);
  await button(page, 'Add wave').click();
  await button(page, 'GO').click();
  await expect(page.locator('.world-view')).toHaveAttribute(
    'data-outcome',
    'incomplete',
  );
  await button(page, 'GO').click();
  await expect(button(page, 'Need a hint?')).toHaveClass(/hint-pulse/);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(button(page, 'Need a hint?')).toHaveCSS(
    'animation-name',
    'none',
  );
  await button(page, 'Need a hint?').click();
  await button(page, 'Next hint').click();
  await expect(page.locator('.failed .block-note')).toHaveText(
    'Bolt hasn’t waved on the marked tile. Look for the hand sign.',
  );
  await button(page, 'Next hint').click();
  await expect(page.locator('.mini-blocks li')).toHaveText(['wave', 'move']);
  await expect(
    page.locator('.hint-panel pre, .mini-blocks button'),
  ).toHaveCount(0);
  await button(page, 'Hint 1').click();
  await expect(page.locator('.mini-blocks')).toHaveCount(0);
  await expect(
    page.getByText('Where are Bolt’s feet when the hand goes up?'),
  ).toBeVisible();
  await button(page, 'Hint 3').click();
  await expect(page.locator('.mini-blocks')).toBeVisible();
  await button(page, 'Next hint').click();
  await button(page, 'Clear').click();
  await button(page, 'Copy move').first().click();
  await button(page, 'Add move').click();
  await button(page, 'Add move').click();
  await button(page, 'Add wave').click();
  await button(page, 'GO').click();
  await discoveriesBeforeReward(page);
  await expect(page.getByRole('img', { name: '2 of 3 stars' })).toBeVisible();
  await expect(page.getByText('Not earned — No hints')).toBeVisible();
});
test('one corrected turn fixes the lab-06 starter', async ({ page }) => {
  test.setTimeout(60000);
  await reachBriefing(page, 5);
  await expect(
    page.getByText('Glitch messed with my plan! Can you fix it?'),
  ).toBeVisible();
  await start(page);
  await expect(page.locator('[data-row]')).toHaveCount(4);
  await button(page, 'GO').click();
  await expect(page.locator('.failed')).toContainText('wall');
  const speech = page.locator('.bolt-speech[data-mood=dizzy]');
  await expect(speech).toContainText(
    'Glitch swapped one of my blocks. Tap it to change it!',
  );
  await expect(page.locator('.hint-pulse')).toHaveCount(0);
  await button(page, 'GO').click();
  await expect(speech).toContainText(
    'Glitch swapped one of my blocks. Tap it to change it!',
  );
  await expect(page.locator('.hint-pulse')).toHaveCount(0);
  await expect(button(page, 'Try smaller version')).toHaveCount(0);
  await button(page, 'Select turn right').click();
  await page.keyboard.press('Delete');
  await button(page, 'Select move').first().click();
  await button(page, 'Add turn left').click();
  await button(page, 'GO').click();
  await discoveriesBeforeReward(page);
  await expect(page.getByRole('img', { name: '3 of 3 stars' })).toBeVisible();
});
test('map, briefing, player, hints and results pass axe', async ({ page }) => {
  const audit = async () =>
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await openMap(page);
  await audit();
  await brief(page, 0);
  await audit();
  await start(page);
  await audit();
  await button(page, 'Need a hint?').click();
  await audit();
  await solve(page, 0);
  await audit();
});
test('the level palette and hard limit constrain every insertion', async ({
  page,
}) => {
  await reachBriefing(page, 2);
  await start(page);
  await expect(page.locator('.palette button')).toHaveCount(2);
  for (let i = 0; i < 9; i++) await button(page, 'Add wave').click();
  await expect(page.locator('[data-row]')).toHaveCount(8);
  await expect(page.locator('.block-notice')).toContainText('full');
});

test('the second hint can show a stopping block before the first run', async ({
  page,
}) => {
  await reachBriefing(page, 2);
  await start(page);
  await button(page, 'Add move').click();
  await button(page, 'Need a hint?').click();
  await button(page, 'Next hint').click();
  await expect(
    page.locator('.failed [aria-current=step]'),
  ).toHaveAccessibleName(/^move,/);
  await expect(page.locator('.failed .block-note')).toHaveText(
    'Bolt hasn’t waved on the marked tile. Look for the hand sign.',
  );
});

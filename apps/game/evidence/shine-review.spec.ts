import { test, expect, type Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { enterMission } from '../e2e/enter-mission';
import { advanceTo, holdClock } from '../e2e/playback-support';
import {
  button,
  brief,
  start,
  discoveriesBeforeReward,
  mapAction,
  openMap,
  solve,
} from '../e2e/region-support';
import { gate } from '../e2e/playtest-support';
import { seedLab } from '../e2e/save-support';
import { recordReview } from './record-review';
const folder = '../../docs/screenshots/step-14c/';
async function shot(page: Page, name: string) {
  await mkdir(folder, { recursive: true });
  const png = await page.screenshot({ path: folder + name + '.png' });
  expect(png.readUInt32BE(16)).toBe(390);
  expect(png.readUInt32BE(20)).toBe(844);
  expect(png.length).toBeLessThanOrEqual(300000);
}
async function card(page: Page, id: string, solution = true) {
  await page.goto(
    '/e2e/fixtures/mission.html?id=' + id + (solution ? '&solution=1' : ''),
  );
  await expect(page.locator('.mission-card h1')).toBeFocused();
}
test('phone mission card, boards, hints and ghost', async ({ page }) => {
  await page.clock.install();
  await holdClock(page);
  for (const [id, name] of [
    ['lab-boss', 'generator'],
    ['lab-10', 'holes'],
    ['can-04', 'stairs'],
  ] as const) {
    await card(page, id);
    if (id === 'lab-boss') await shot(page, 'generator-card');
    await enterMission(page);
    await page.clock.runFor(1100);
    await shot(page, name + '-board');
    await button(page, 'Hint').click();
    await expect(page.locator('.toy-surface')).toHaveAttribute(
      'data-guide',
      /\d,\d/,
    );
    await shot(page, name + '-hint');
    if (id === 'lab-boss') {
      await button(page, 'Next hint').click();
      await page.clock.runFor(850);
      await shot(page, 'generator-ghost');
    }
  }
});
test('three authored teaching sequences', async ({ page }) => {
  await page.clock.install();
  await holdClock(page);
  for (const [id, name, time] of [
    ['can-01', 'repeat', 3400],
    ['grove-02', 'branch', 5050],
    ['grove-08', 'until', 4100],
  ] as const) {
    await card(page, id);
    await button(page, 'Watch Bolt show me').click();
    await page.clock.runFor(time);
    await expect(page.locator('.show-me')).toHaveAttribute('data-demo', name);
    await shot(page, 'demo-' + name);
  }
});
test('camera and reactions through a generator run', async ({ page }) => {
  await page.clock.install();
  await holdClock(page);
  await card(page, 'lab-boss');
  await enterMission(page);
  await button(page, 'GO').click();
  for (const [name, selector, time] of [
    ['follow', '[data-action=move_forward]', 170],
    ['happy', '[data-action=pick_up][data-batteries="1"]', 115],
    ['goal-burst', '[data-action=pick_up][data-batteries="2"]', 125],
    ['strain', '[data-action=move_forward][data-carrying=true]', 120],
    ['glitch-grumble', '[data-outcome=success]', 550],
  ] as const) {
    await advanceTo(page, page.locator('.toy-surface' + selector));
    await page.clock.runFor(time);
    await shot(page, name);
  }
  await card(page, 'lab-10', false);
  await enterMission(page);
  await page.clock.runFor(1020);
  await shot(page, 'worried');
  await card(page, 'lab-boss', false);
  await enterMission(page);
  await button(page, 'Add turn left').click();
  await button(page, 'Add move').click();
  await button(page, 'GO').click();
  await advanceTo(page, page.locator('[data-failure=bumped_wall]'));
  await shot(page, 'dizzy');
});
test('boss win in the live campaign', async ({ page }) => {
  await seedLab(page);
  await brief(page, 12);
  await start(page);
  await solve(page, 12);
  await expect(
    page.locator('.success-overlay[data-boss=true] .win-room'),
  ).toBeVisible();
  await page.waitForTimeout(1350);
  await shot(page, 'lab-boss-win');
});
test('copyable toy-board timing on a phone viewport', async ({ page }) => {
  await openMap(page);
  await mapAction(page, 'Grown-up area');
  await gate(page);
  await button(page, 'Device check').click();
  await button(page, 'Run smoothness test').click();
  await expect(page.getByLabel('Device report')).toHaveValue(
    /fps.*worst frame/,
    { timeout: 12000 },
  );
  await page.locator('.device-timing').scrollIntoViewIfNeeded();
  await shot(page, 'device-check');
  console.log(
    'PHONE_DEVICE',
    await page.locator('.device-timing [role=status]').innerText(),
  );
});
test('phone film with card, demonstration, plan, effects and reward', async ({
  browser,
  baseURL,
}) => {
  await recordReview(
    browser,
    baseURL!,
    '../../evidence/step-14c',
    'watch-build-win.webm',
    async (page, clips) => {
      await seedLab(page, ['lab-03']);
      await brief(page, 2);
      const from = Date.now();
      await page.waitForTimeout(600);
      await button(page, 'Watch Bolt show me').click();
      await expect(page.locator('.show-me')).toBeVisible();
      await expect(page.locator('.show-me')).toHaveCount(0, { timeout: 10000 });
      await start(page);
      for (const name of ['move', 'move', 'move', 'wave'])
        await button(page, 'Add ' + name).click();
      await button(page, 'GO').click();
      await discoveriesBeforeReward(page);
      await page.waitForTimeout(1200);
      clips.push([from, Date.now()]);
    },
  );
});

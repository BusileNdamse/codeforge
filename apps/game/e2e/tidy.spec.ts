import { fakeVoice } from './reach-support';
import { clearPlan } from './region-support';
import { playerTile } from './region-support';
import { enterMission } from './enter-mission';
import { showPython } from './region-support';
import { readFile } from 'node:fs/promises';
import { env } from 'node:process';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { button, createPlayer, mapAction, openMap } from './region-support';
import { seedCanyon, island, canyonStop, buildLoop } from './canyon-support';
import { gate } from './playtest-support';
import { wideFont } from './reach-support';
import type { Saves } from '../src/save/saves';

test.beforeEach(async ({ page }) => {
  await fakeVoice(page);
});
test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
test.beforeEach(async ({ page }) => {
  if (env.CODEFORGE_WIDE_FONT) await wideFont(page);
});
async function photo(target: Page | Locator, name: string) {
  if (env.CODEFORGE_TIDY_EVIDENCE && !env.CODEFORGE_WIDE_FONT)
    await target.screenshot({
      path: '../../docs/screenshots/step-13-1/' + name + '.png',
      animations: 'disabled',
    });
}
async function grown(page: Page) {
  await mapAction(page, 'Grown-up area');
  await expect(
    page.getByRole('heading', { name: 'Playtest: open a region' }),
  ).toHaveCount(0);
  await gate(page);
}
async function download(page: Page, label: string) {
  const file = page.waitForEvent('download');
  await button(page, label).click();
  return readFile(await (await file).path(), 'utf8');
}
test('gated shortcut opens each region and its story, marks exports and restores earned access', async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: undefined,
    });
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: undefined,
    });
  });
  await openMap(page);
  await grown(page);
  const section = page.locator('.playtest-shortcut');
  await section.getByRole('button', { name: 'Loop Canyon' }).click();
  await button(page, 'Cancel').click();
  await expect(section.getByRole('status')).toHaveCount(0);
  await section.getByRole('button', { name: 'Loop Canyon' }).click();
  await button(page, 'Confirm and open region').click();
  await expect(section.getByRole('status')).toContainText(
    'Loop Canyon is open for Bright Fox',
  );
  await button(page, 'Map').click();
  await expect(page.locator('.room-door[aria-disabled=false]')).toHaveCount(13);
  await island(page);
  await button(page, 'Skip journey').click();
  await expect(
    page.locator('.route-stops button[aria-disabled=false]'),
  ).toHaveCount(1);
  await grown(page);
  await section.getByRole('button', { name: 'Sensor Grove' }).click();
  await photo(section, 'confirmation');
  await page.context().setOffline(true);
  await button(page, 'Confirm and open region').click();
  await expect(section.getByRole('status')).toContainText(
    'Sensor Grove is open for Bright Fox',
  );
  await page.context().setOffline(false);
  await button(page, 'Map').click();
  await expect(
    page.locator('.route-stops button[aria-disabled=false]'),
  ).toHaveCount(13);
  await button(page, 'Sky map').click();
  await page.getByRole('button', { name: /Explore Sensor Grove/ }).click();
  await expect(page.locator('.grove-story h1')).toContainText(
    'Glitch tangled the grove',
  );
  await button(page, 'Next').click();
  await expect(page.locator('.grove-story h1')).toHaveCSS('hyphens', 'none');
  await photo(page, 'heading-after');
  await button(page, 'Explore the beds').click();
  await expect(
    page.locator('.grove-map li button[aria-disabled=false]'),
  ).toHaveCount(1);
  await photo(page, 'map-after');
  await page.locator('[data-level="grove-01"] button').click();
  await enterMission(page);
  await button(page, 'Add move').click();
  await button(page, 'GO').click();
  await expect(page.locator('.missing-goal')).toBeVisible();
  await button(page, 'Map').click();
  await button(page, 'Sky map').click();
  await page.getByRole('button', { name: /Forge Lab/ }).click();
  await grown(page);
  await photo(section, 'opened-player');
  const json = JSON.parse(await download(page, 'Export JSON')) as Awaited<
    ReturnType<Saves['results']>
  >;
  expect(json.profiles[0]).toMatchObject({
    openedForPlaytest: true,
    playtestRegion: 'sensor-grove',
  });
  expect(json.attempts.find((a) => a.levelId === 'grove-01')).toMatchObject({
    openedForPlaytest: true,
  });
  const attempts = await download(page, 'Export attempts CSV');
  expect(attempts.split('\r\n')[0]).toContain('"openedForPlaytest"');
  expect(
    attempts.split('\r\n').find((row) => row.includes('"grove-01"')),
  ).toMatch(/"true"$/);
  const mastery = await download(page, 'Export mastery CSV');
  expect(mastery.split('\r\n')[0]).toContain('openedForPlaytest');
  expect(
    mastery
      .split('\r\n')
      .slice(1)
      .every((row) => row.endsWith(',true')),
  ).toBe(true);
  await button(page, 'Copy summary for WhatsApp').click();
  const summary = page.getByRole('textbox', { name: 'Player summary' });
  await expect(summary).toHaveValue(
    /Opened for playtest[\s\S]+grove-01[^\n]*Opened for playtest/,
  );
  await photo(summary, 'export-marker');
  await button(page, 'Undo shortcut and return to real progress').click();
  await expect(section.getByRole('status')).toHaveCount(0);
  const after = JSON.parse(await download(page, 'Export JSON')) as typeof json;
  expect(after.profiles[0]?.playtestRegion).toBeUndefined();
  expect(after.profiles[0]?.openedForPlaytest).toBe(true);
  expect(after.attempts).toEqual(json.attempts);
  await button(page, 'Map').click();
  await expect(page.locator('.room-door[aria-disabled=false]')).toHaveCount(1);
  await button(page, 'Sky map').click();
  for (const name of [/^Loop Canyon/, /^Sensor Grove/])
    await expect(page.getByRole('button', { name })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
});

test('a grown-up opens the selected profile while the other child keeps their own locks', async ({
  page,
}) => {
  await openMap(page);
  await mapAction(page, 'Switch player');
  await createPlayer(page, 'Moon Otter');
  await grown(page);
  const players = page.getByRole('combobox', { name: 'Player', exact: true });
  await button(page, 'Loop Canyon').click();
  await players.selectOption({ label: 'Bright Fox' });
  await expect(button(page, 'Confirm and open region')).toHaveCount(0);
  await button(page, 'Sensor Grove').click();
  await button(page, 'Confirm and open region').click();
  await expect(page.locator('.playtest-shortcut [role=status]')).toContainText(
    'Bright Fox',
  );
  await button(page, 'Map').click();
  await expect(page.locator('.room-door[aria-disabled=false]')).toHaveCount(1);
  await page.reload();
  await button(page, 'Play').click();
  await button(page, 'Switch player').click();
  await playerTile(page, 'Bright Fox').click();
  await button(page, 'Forge Lab').click();
  await expect(page.locator('.room-door[aria-disabled=false]')).toHaveCount(13);
  await button(page, 'Sky map').click();
  await expect(
    page.getByRole('button', { name: /Explore Sensor Grove/ }),
  ).toBeEnabled();
});

async function columns(page: Page) {
  const lines = page.locator('.python-line, .else-python');
  await expect(lines.nth(2)).toBeVisible();
  const positions = await lines.evaluateAll((nodes) =>
    nodes.map((n) => {
      const code = n.querySelector('code')!,
        num = n.querySelector('small')!;
      return {
        number: num.getBoundingClientRect().x,
        code: code.getBoundingClientRect().x,
        source: code.textContent,
        white: getComputedStyle(code).whiteSpace,
        fontSize: getComputedStyle(code).fontSize,
      };
    }),
  );
  expect(positions.length).toBeGreaterThanOrEqual(3);
  expect(positions.some((p) => p.source?.startsWith('        '))).toBe(true);
  for (const pos of positions) {
    expect(Math.abs(positions[0]!.number - pos.number)).toBeLessThan(1);
    expect(Math.abs(positions[0]!.code - pos.code)).toBeLessThan(1);
    expect(pos.fontSize).toBe(positions[0]!.fontSize);
    expect(pos.white).toMatch(/^pre/);
  }
}
test('nested Canyon and Grove Python use a shared number and source column on phones and desktop', async ({
  page,
}) => {
  test.setTimeout(75000);
  await seedCanyon(page, 13);
  await island(page);
  await button(page, 'Skip journey').click();
  await canyonStop(page, 12);
  await buildLoop(
    page,
    'for i in range(3):\n    for i in range(3):\n        move()',
  );
  for (let i = 0; i < 7; i++) await button(page, 'Add move').click();
  await showPython(page);
  await expect(page.locator('.python-line small').last()).toHaveText('10');
  for (const width of [390, 1080]) {
    await page.setViewportSize({ width, height: 920 });
    await columns(page);
  }
  await page.goto(
    'http://127.0.0.1:5179/e2e/fixtures/grove.html?bug=whileStop',
  );
  await clearPlan(page);
  for (const name of ['while', 'if / else', 'move'])
    await button(page, 'Add ' + name).click();
  await button(page, 'Add inside else').click();
  await button(page, 'Add turn right').click();
  // The fixture exercises the production editor with every conditional enabled.
  await showPython(page);
  await expect(page.locator('.else-python code')).toHaveText('    else:');
  for (const width of [1080, 360]) {
    await page.setViewportSize({ width, height: 920 });
    await columns(page);
  }
});

import { playerTile } from './region-support';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { button, openMap } from './region-support';
import { managePlayers } from './playtest-support';
import { wideFont, noTextOverflow } from './reach-support';
import { visitMaps } from './menu-tour';
import { visibleWords } from './menu-words';

test.beforeEach(async ({ page }, info) => {
  if (info.project.name === 'wide-font' || process.env.CODEFORGE_WIDE_FONT)
    await wideFont(page);
});
test('map and player reading budget, mission names and keyboard order', async ({
  page,
}) => {
  test.setTimeout(65000);
  await page.setViewportSize({ width: 390, height: 844 });
  await visitMaps(page, async (place) => {
    await expect(page.locator('.atlas-' + place + ' h1')).toBeVisible();
    expect((await visibleWords(page)).length).toBeLessThanOrEqual(10);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    const next = page.locator('[data-next=true]');
    if (await next.count()) await expect(next).toBeInViewport({ ratio: 1 });
    const stops = page.locator('[data-level] button');
    if (place !== 'sky') {
      await expect(stops).toHaveCount(13);
      await stops.first().focus();
      for (let i = 0; i < 13; i++) {
        await expect(stops.nth(i)).toBeFocused();
        await expect(stops.nth(i)).toHaveAccessibleName(
          new RegExp(
            '^Mission ' + (i + 1) + ': .+\\. (Next|Locked|Repaired|Open)\\.$',
          ),
        );
        if (i < 12) await page.keyboard.press('Tab');
      }
    }
  });
  await button(page, 'Switch player').click();
  await expect(playerTile(page, 'Bright Fox')).toBeVisible();
  expect((await visibleWords(page, ['Bright Fox'])).length).toBeLessThanOrEqual(
    10,
  );
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
for (const size of ['normal', 'extra'])
  test('menu viewport matrix ' + size, async ({ page }) => {
    test.setTimeout(65000);
    await visitMaps(
      page,
      async (place) => {
        await expect(page.locator('.atlas-' + place)).toBeVisible();
        for (const [width, height] of [
          [360, 640],
          [390, 844],
          [640, 360],
          [844, 390],
          [1280, 800],
          [800, 1280],
        ] as const) {
          await page.setViewportSize({ width, height });
          await noTextOverflow(page);
          const controls = page.locator(
            '.atlas-head button,.atlas-bank button,.map-primary,.atlas-dock button',
          );
          for (const control of await controls.all())
            await expect(control).toBeInViewport({ ratio: 1 });
          const undersized = await page
            .locator('.atlas button')
            .evaluateAll((nodes) =>
              nodes
                .filter((n) => {
                  const r = n.getBoundingClientRect();
                  return r.width < 48 || r.height < 48;
                })
                .map((n) => n.outerHTML.slice(0, 120)),
            );
          expect(undersized).toEqual([]);
        }
      },
      size,
    );
  });
test('paint preview, age-gated rename and saved avatar follow the selected player', async ({
  page,
}) => {
  await page.goto('./');
  await button(page, 'Play').click();
  await button(page, 'New player').click();
  const pixels = () =>
    page
      .locator('.paint-preview canvas,.profile-tile canvas')
      .evaluate((n) => (n as HTMLCanvasElement).toDataURL());
  const blue = await pixels();
  await page.getByRole('radio', { name: 'Orange' }).check();
  await expect.poll(pixels).not.toBe(blue);
  const orange = await pixels();
  await button(page, 'Bright Fox').click();
  await button(page, 'Create player').click();
  await button(page, 'Skip').click();
  await button(page, 'Map').click();
  await button(page, 'Switch player').click();
  await expect.poll(pixels).toBe(orange);
  await expect(page.getByRole('button', { name: /delete/i })).toHaveCount(0);
  await managePlayers(page);
  await page.getByLabel('Rename player').fill('Amber Fox');
  await button(page, 'Save nickname').click();
  await expect(
    page.getByRole('button', { name: 'Hold to delete Amber Fox' }),
  ).toBeVisible();
  await button(page, 'Back').click();
  await playerTile(page, 'Amber Fox').click();
  await openMap(page);
  await button(page, 'Switch player').click();
  await expect(playerTile(page, 'Amber Fox')).toBeVisible();
  await expect.poll(pixels).toBe(orange);
});

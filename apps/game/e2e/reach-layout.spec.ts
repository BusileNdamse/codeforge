import { checkControlLabels } from './control-labels';
import { enterMission } from './enter-mission';
import { test, expect, type Page } from '@playwright/test';
import { pseudo } from '../src/i18n/pseudo';
import { button, mapAction } from './region-support';
import { seedCanyon } from './canyon-support';
import { noTextOverflow, layoutFonts, fakeVoice } from './reach-support';

test.use({
  baseURL: 'http://127.0.0.1:5179',
  viewport: { width: 390, height: 844 },
  reducedMotion: 'reduce',
});
const named = (page: Page, text: string) =>
  button(page, pseudo(text).replace('{robot}', 'Bolt'));
async function checkScreen(page: Page, selector: string) {
  await expect(page.locator(selector).first()).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-XA');
  await noTextOverflow(page);
  await checkControlLabels(page);
}
async function menu(page: Page, name: string) {
  if (name === '{robot}’s bay') {
    await page.locator('.atlas-dock button').first().click();
    return;
  }
  if (await page.locator('.atlas').isVisible())
    await named(page, 'Settings').click();
  if (name !== 'Settings') await named(page, name).click();
}

for (const font of ['default', 'wide']) {
  test.describe(font + ' fonts', () => {
    test.beforeEach(async ({ page }) => {
      await layoutFonts(page, font === 'wide');
      await fakeVoice(page);
    });
    test('pseudo-English Grove, player picker and colour swatches fit at 360px', async ({
      page,
    }) => {
      await seedCanyon(page, 13);
      await page.goto('./?previewLanguage=en-XA');
      await button(page, 'Play').click();
      await page.setViewportSize({ width: 360, height: 640 });
      await page.locator('.atlas-dock button').last().click();
      await page.locator('[data-choice="extra"]').click();
      await named(page, 'Sky map').click();
      await page.locator('.sky-route button').nth(2).click();
      await page.locator('.grove-story button').last().click();
      await checkScreen(page, '.atlas-grove');
      await page.locator('.atlas-head .switch').click();
      await checkScreen(page, '.profile-deck');
      await page.locator('.new-tile').click();
      await checkScreen(page, '.paint-preview');
    });
    test('pseudo-English quiz, reward, bay, shop, feedback, settings and grown-up tables wrap', async ({
      page,
    }) => {
      test.setTimeout(65000);
      await page.goto('./?previewLanguage=en-XA');
      for (const label of ['Play', 'New player', 'Bright Fox', 'Create player'])
        await button(page, label).click();
      await named(page, 'Skip').click();
      await page.locator('.sky-route button').first().click();
      await page.locator('[data-level=lab-01] button').click();
      await named(page, 'Quiz for {robot}').click();
      const dots = page.locator('.quiz-dots i');
      await expect(dots).toHaveCount(10);
      for (const [n, dot] of (await dots.all()).entries()) {
        await expect(dot).toHaveClass('current');
        await checkScreen(page, '.playtest h1');
        if (font === 'wide')
          await expect(page.locator('.playtest h1')).toHaveCSS(
            'font-family',
            '"DejaVu Sans Mono"',
          );
        if (n === 0) await page.locator('.picture-grid button').first().click();
        else if (n === 2) {
          for (let i = 0; i < 3; i++)
            await page.locator('.quiz-options button:enabled').first().click();
        } else await page.locator('.quiz-options button').first().click();
      }
      await expect(
        page.getByRole('heading', {
          name: pseudo('Quiz finisher'),
          exact: true,
        }),
      ).toBeVisible();
      await checkScreen(page, '.playtest h1');
      await named(page, 'Continue').click();
      await enterMission(page);
      await page.locator('.play-header [title]').click();
      await checkScreen(page, '.instant-player .bolt-speech');
      await page.locator('.instant-command').click();
      await checkScreen(page, '.success-overlay');
      await named(page, 'Map').click();
      await checkScreen(page, '.floor-grid');
      await menu(page, '{robot}’s bay');
      await checkScreen(page, '.turntable');
      await named(page, 'Hats').click();
      await checkScreen(page, '.wares');
      await named(page, 'Skills').click();
      await checkScreen(page, '.skill-meters');
      await named(page, '{robot}’s brain').click();
      await checkScreen(page, '.neural-board');
      await page.locator('.skills-route button').nth(2).click();
      await checkScreen(page, '.brain-reveal');
      await named(page, 'Notes').click();
      await checkScreen(page, '.scrapbook');
      await named(page, 'Brain').click();
      await named(page, 'Bolt').click();
      await named(page, 'Map').click();
      await menu(page, 'Feedback');
      await checkScreen(page, '.feedback-faces');
      await named(page, 'Settings').click();
      await menu(page, 'Settings');
      await checkScreen(page, '.island-settings');
      await named(page, 'Map').click();
      await menu(page, 'Grown-ups');
      const gate = page.locator('.playtest form');
      const numbers = (await gate.innerText()).match(/(\d+) × (\d+)/)!;
      await gate
        .locator('input')
        .fill(String(Number(numbers[1]) * Number(numbers[2])));
      await gate.locator('button').click();
      await checkScreen(page, '.mastery-table');
    });
    test('pseudo-English sky, railway, briefing, player and expanded hint wrap', async ({
      page,
    }) => {
      await seedCanyon(page, 6);
      await mapAction(page, 'Settings');
      await page.locator('summary').filter({ hasText: 'Language' }).click();
      await page
        .getByRole('button', { name: 'Pseudo-English', exact: true })
        .click();
      await named(page, 'Map').click();
      await named(page, 'Sky map').click();
      await checkScreen(page, '.sky-route');
      await page.locator('.sky-route button').nth(1).click();
      await page.locator('.cinema-skip').click();
      await checkScreen(page, '.route-stops');
      await page.locator('[data-level="can-05"] button').click();
      await checkScreen(page, '.mission-card ol');
      await enterMission(page);
      await named(page, 'Skip Glitch').click();
      await page.locator('.play-header [title]').click();
      await checkScreen(page, '.hint-panel');
    });
  });
}

import { checkControlLabels } from '../e2e/control-labels';
import { test, expect, type Page } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { button, mapAction, brief, solve } from '../e2e/region-support';
import { seedCanyon } from '../e2e/canyon-support';
import { seedLab } from '../e2e/save-support';
import { visibleWords } from '../e2e/menu-words';
const dir = resolve(
  '../../evidence/' +
    (process.env.MENU_STEP ?? 'step-15a') +
    '/' +
    (process.env.MENU_BASELINE ? 'before' : 'after'),
);
test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
async function shot(page: Page, id: string) {
  const ready: Record<string, string> = {
    brain: 'Notes',
    notes: 'Certificate',
    feedback: 'Happy',
    settings: 'Story',
    bay: 'Paint',
    shop: 'Paint',
  };
  if (ready[id]) await button(page, ready[id]).waitFor();
  await checkControlLabels(page);
  await mkdir(dir, { recursive: true });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await page.screenshot({ path: dir + '/' + id + '.png' });
  const words = await visibleWords(
    page,
    id === 'new-player' ? [] : ['Bright Fox'],
  );
  if (id === 'certificate' && !(await page.locator('.award-plaque').count())) {
    const ink = await page
      .locator('canvas[width="1000"]')
      .getAttribute('data-inventory-ink');
    words.push(
      ...((ink ?? '')
        .replaceAll('Bright Fox', '')
        .replace(/\b[0-9a-f]{7,40}\b/gi, '')
        .match(/[\p{L}]+(?:[’'-][\p{L}]+)*/gu) ?? []),
    );
  }
  await writeFile(dir + '/' + id + '.json', JSON.stringify(words));
  console.log('INVENTORY', id, words.length);
  if (['bay', 'hats', 'gadgets', 'skills'].includes(id)) {
    const budget = await visibleWords(page, ['Bright Fox'], true);
    await writeFile(dir + '/' + id + '-budget.json', JSON.stringify(budget));
  }
}
test('profiles, opening and initial menu', async ({ page }) => {
  await page.goto('./');
  await button(page, 'Play').waitFor();
  await shot(page, 'title');
  await button(page, 'Play').click();
  await button(page, 'New player').click();
  await shot(page, 'new-player');
  await button(page, 'Bright Fox').click();
  await button(page, 'Create player').click();
  await button(page, 'Skip').waitFor();
  await shot(page, 'opening');
  await button(page, 'Skip').click();
  await button(page, 'Forge Lab').click();
  await button(page, 'Play 1').click();
  await button(page, 'Quiz for Bolt').click();
  await page.getByText(/1 of 10/).waitFor();
  await shot(page, 'quiz');
  await page.reload();
  await button(page, 'Play').click();
  await button(page, 'Forge Lab').click();
  await page
    .getByRole('heading', { name: 'Awakening Lab', exact: true })
    .waitFor();
  await shot(page, 'lab-map');
  if (process.env.MENU_BASELINE) {
    await button(page, 'Menu').click();
    await shot(page, 'menu');
  }
  await mapAction(page, 'Switch player');
  await page.locator('.profile-tile').first().waitFor();
  await shot(page, 'players');
});
test('islands and both later maps', async ({ page }) => {
  await seedCanyon(page, 13);
  await button(page, 'Sky map').click();
  await page.getByRole('button', { name: /Loop Canyon/ }).waitFor();
  await shot(page, 'sky-map');
  await page.getByRole('button', { name: /Loop Canyon/ }).click();
  await button(page, 'Skip journey').click();
  await page.locator('[data-level=can-01] button').waitFor();
  await shot(page, 'canyon-map');
  await button(page, 'Sky map').click();
  await page.getByRole('button', { name: /Explore Sensor Grove/ }).click();
  await button(page, 'Next').click();
  await button(page, 'Explore the beds').click();
  await page.locator('[data-level=grove-01] button').waitFor();
  await shot(page, 'grove-map');
});
test('other child destinations and take-home', async ({ page }) => {
  await page.addInitScript(() => {
    // eslint-disable-next-line @typescript-eslint/unbound-method -- Forward to the original canvas receiver.
    const draw = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (
      ...args: Parameters<typeof draw>
    ) {
      if (this.canvas.width === 1000 && this.canvas.closest('.payoff-stage')) {
        const lines = JSON.parse(
          this.canvas.dataset.inventoryLines ?? '{}',
        ) as Record<string, string>;
        lines[args[1] + ',' + args[2]] = args[0];
        this.canvas.dataset.inventoryLines = JSON.stringify(lines);
        this.canvas.dataset.inventoryInk = Object.values(lines).join(' ');
      }
      draw.apply(this, args);
    };
  });
  await seedLab(page);
  await brief(page, 12);
  await solve(page, 12);
  await button(page, 'Map').click();
  await mapAction(page, 'Bolt’s bay');
  await shot(page, 'bay');
  await shot(page, 'shop');
  await page.getByRole('button', { name: /^Buy Coral shell / }).click();
  await shot(page, 'buy');
  await button(page, 'Not now').click();
  for (const tab of ['Hats', 'Gadgets', 'Skills']) {
    await button(page, tab).click();
    await shot(page, tab.toLowerCase());
  }
  await button(page, 'Map').click();
  await mapAction(page, 'Bolt’s brain');
  await shot(page, 'brain');
  await page.locator('.skills-route button').first().click();
  await shot(page, 'brain-card');
  await button(page, 'Notes').click();
  await shot(page, 'notes');
  await button(page, 'Lab code').scrollIntoViewIfNeeded();
  if (process.env.MENU_BASELINE) await shot(page, 'take-home');
  await button(page, 'Certificate').click();
  await expect(button(page, 'Save image')).toBeEnabled();
  await shot(page, 'certificate');
  await button(page, 'Back to skills').click();
  await button(page, 'Brain').click();
  await button(page, 'Map').click();
  await mapAction(page, "Tell us how it's going");
  await shot(page, 'feedback');
  await button(page, 'Settings').click();
  await mapAction(page, 'Settings');
  await shot(page, 'settings');
  if (!process.env.MENU_BASELINE) {
    const takeHome = page.locator('summary').filter({ hasText: 'Take-home' });
    await takeHome.click();
    await button(page, 'Lab code').scrollIntoViewIfNeeded();
    await shot(page, 'take-home');
  }
  await button(page, 'Story').click();
  await button(page, 'Skip').waitFor();
  await shot(page, 'story-replay');
});

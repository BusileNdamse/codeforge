import { fakeVoice } from './reach-support';
import { auditHeldScene, holdClock } from './playback-support';
import { mapAction } from './region-support';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { firstOpening, nextScene, greetings } from './hook-support';
import {
  button,
  brief,
  start,
  build,
  discoveriesBeforeReward,
} from './region-support';
import { seedLab } from './save-support';
import { awakeningLab } from '@codeforge/content';
test.beforeEach(async ({ page }) => {
  await fakeVoice(page);
});
test.use({ viewport: { width: 390, height: 844 } });
test('an inventor wakes Bolt, counts steps, writes a plan and previews a turn', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  test.setTimeout(60000);
  const audit = async () =>
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.clock.install();
  await firstOpening(page);
  await holdClock(page);
  for (let s = 0; s < 3; s++) {
    await expect(page.locator('.opening h1')).toHaveCSS('hyphens', 'none');
    await auditHeldScene(page, page.locator('.opening'));
    await nextScene(page, s, true);
  }
  await auditHeldScene(page, page.locator('.opening'));
  await greetings(page);
  await page.clock.resume();
  const startTime = Date.now();
  await button(page, 'Yes!').press('Enter');
  await button(page, 'Forge Lab').click();
  await button(page, 'Play 1').click();
  await start(page);
  await expect(
    page.getByRole('status').filter({ hasText: 'Tap wave to say hello.' }),
  ).toBeVisible();
  await expect(page.getByRole('tree')).toHaveCount(0);
  await button(page, 'wave').press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  console.log('Yes to first success:', Date.now() - startTime, 'ms');
  expect(Date.now() - startTime).toBeLessThan(20000);
  await expect(page.locator('.confetti')).toHaveCount(0);
  await audit();
  await button(page, 'Next').press('Enter');
  await start(page);
  await audit();
  await button(page, 'move').press('Enter');
  await expect(page.getByText('One!', { exact: true })).toBeVisible();
  await expect(button(page, 'move')).toBeEnabled();
  await button(page, 'move').press('Enter');
  await expect(page.getByText('Two!', { exact: true })).toBeVisible();
  await button(page, 'Next').press('Enter');
  await start(page);
  await expect(page.getByText('Walk to the ring. Wave there.')).toBeVisible();
  await build(page, awakeningLab[2]!.referenceSolution);
  await expect(page.getByText('Walk to the ring. Wave there.')).toHaveCount(0);
  await button(page, 'Bolt').click();
  await expect(page.getByText('Walk to the ring. Wave there.')).toBeVisible();
  await audit();
  await button(page, 'GO').press('Enter');
  await discoveriesBeforeReward(page);
  await button(page, 'Next').press('Enter');
  await start(page);
  await button(page, 'Add turn right').focus();
  await expect(page.locator('.world-view')).toHaveAttribute(
    'data-turn-preview',
    'turn_right',
  );
  await button(page, 'Add turn right').press('Enter');
  await button(page, 'Select turn right').focus();
  await expect(page.locator('.world-view')).toHaveAttribute(
    'data-turn-preview',
    'turn_right',
  );
  await button(page, 'Map').click();
  await mapAction(page, 'Bolt’s bay');
  await button(page, 'Skills').click();
  await page.locator('summary').filter({ hasText: 'Learned skills' }).click();
  await expect(page.getByRole('heading', { name: 'Program' })).toBeVisible();
  await expect(
    page.getByText('A list of instructions is called a program.'),
  ).toBeVisible();
});
test('Skip works in every scene and settings replay and volumes survive reload', async ({
  page,
}) => {
  await page.clock.install();
  await firstOpening(page);
  await holdClock(page);
  for (let s = 0; s < 4; s++) {
    if (s) {
      await mapAction(page, 'Settings');
      await holdClock(page);
      await button(page, 'Story').click();
      for (let i = 0; i < s; i++) await nextScene(page, i, true);
    }
    await button(page, 'Skip').click();
    await page.clock.resume();
    await button(page, 'Forge Lab').click();
    await button(page, 'Play 1').click();
    await start(page);
    await expect(button(page, 'wave')).toBeVisible();
    await button(page, 'Map').click();
  }
  await mapAction(page, 'Settings');
  await page.getByRole('switch', { name: 'Sound', exact: true }).click();
  await page.locator('summary').filter({ hasText: 'Sound test' }).click();
  await page.getByLabel('Sound effects').fill('.25');
  await page.getByLabel('Bolt’s voice').fill('.75');
  await expect(
    page.getByRole('switch', { name: 'Sound', exact: true }),
  ).not.toBeChecked();
  await expect(page.getByLabel('Bolt’s voice')).toHaveValue('0.75');
  await page.reload();
  await button(page, 'Play').click();
  await expect(page.getByRole('heading', { name: 'Sky map' })).toBeVisible();
  await mapAction(page, 'Settings');
  await expect(
    page.getByRole('switch', { name: 'Sound', exact: true }),
  ).not.toBeChecked();
  await expect(page.getByLabel('Sound effects')).toHaveValue('0.25');
  await expect(page.getByLabel('Bolt’s voice')).toHaveValue('0.75');
});
test('each mission exposes its authored controls and instant hints change stars', async ({
  page,
}) => {
  test.setTimeout(60000);
  await seedLab(page);
  for (const [i, l] of awakeningLab.entries()) {
    await brief(page, i);
    if (i === 5) {
      await expect(button(page, "Let's go!")).toBeVisible();
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    }
    await start(page);
    if (l.ui.controls.includes('clear') && !l.starterSource)
      await button(page, 'Add move').click();
    if (l.ui.controls.includes('reset')) await button(page, 'More').click();
    for (const [key, label] of [
      ['go', 'GO'],
      ['clear', 'Clear all'],
      ['undo', 'Undo'],
      ['step', 'Step'],
      ['reset', 'Reset'],
    ] as const) {
      const b = page.getByRole('button', {
        name: label === 'Undo' ? /Undo/ : label,
        exact: true,
      });
      await expect(b).toHaveCount(l.ui.controls.includes(key) ? 1 : 0);
    }
    await expect(
      page.getByRole('button', { name: /Playback speed/ }),
    ).toHaveCount(0);
    await expect(page.getByLabel('Timeline')).toHaveCount(0);
    if (!i) {
      await button(page, 'Hint').click();
      await button(page, 'wave').click();
      await expect(
        page.getByRole('group', { name: '2 of 3 stars' }),
      ).toBeVisible();
    }
    await button(page, 'Map').click();
  }
});

import { enterMission } from './enter-mission';
import { expect, type Page } from '@playwright/test';
import { awakeningLab } from '@codeforge/content';
export const button = (page: Page, name: string) =>
  name === 'Add pick up'
    ? page.getByRole('button', { name: /^Add (Grab|pick up)$/i })
    : name === 'Hint'
      ? page.getByRole('button', { name: /^Hint \d+$/ })
      : name === 'Map'
        ? page.getByRole('button', { name: /^(Map|Back to the map)$/ })
        : page.getByRole('button', { name, exact: true });
export async function showPython(page: Page) {
  await button(page, 'Settings').click();
  await page.getByRole('switch', { name: 'Show Python' }).click();
}
export async function mapAction(page: Page, name: string) {
  const target = button(page, name).and(
    page.locator('button:not(.play-header button)'),
  );
  await target.or(button(page, 'Menu')).first().waitFor();
  if (!(await target.isVisible()) && (await button(page, 'Menu').isVisible()))
    await button(page, 'Menu').click();
  await target.click();
}
export async function createPlayer(page: Page, nickname = 'Bright Fox') {
  await button(page, 'New player').click();
  await button(page, nickname).click();
  await button(page, 'Create player').click();
  await button(page, 'Skip').click();
  await button(page, 'Map').click();
}
export async function enterProfile(page: Page) {
  const picker = page.getByRole('heading', { name: "Who's playing?" }),
    map = page.getByRole('heading', { name: 'Awakening Lab' });
  await expect(picker.or(map)).toBeVisible();
  if (await picker.isVisible()) await createPlayer(page);
}
export async function openMap(page: Page, url = './') {
  await page.goto(url);
  await button(page, 'Play').click();
  await enterProfile(page);
  await expect(
    page.getByRole('heading', { name: 'Awakening Lab' }),
  ).toBeVisible();
}
export async function brief(page: Page, index: number) {
  await page
    .locator('[data-level="' + awakeningLab[index]!.id + '"] button')
    .click();
}
export async function start(page: Page) {
  await expect(
    page
      .locator('.mission-player,.instant-player')
      .or(button(page, "Let's go!")),
  ).toBeVisible();
  if (await button(page, "Let's go!").isVisible()) await enterMission(page);
}
export async function build(page: Page, source: string) {
  await start(page);
  for (const line of source.trim().split('\n'))
    await button(
      page,
      'Add ' + line.replace('()', '').replaceAll('_', ' '),
    ).click();
}
export async function executeSolution(page: Page, index: number, extra = '') {
  await start(page);
  const level = awakeningLab[index]!;
  if (level.starterSource) await button(page, 'Clear').click();
  if (level.ui.mode === 'instant') {
    for (const cmd of level.referenceSolution.split('\n'))
      await button(page, cmd.replace('()', '')).click();
  } else {
    await build(page, extra + level.referenceSolution);
    await button(page, 'GO').click();
  }
}
export async function discoveriesBeforeReward(page: Page) {
  const card = button(page, 'Collect card'),
    offer = button(page, 'Later'),
    end = button(page, 'Skip ending'),
    reward = page.getByRole('heading', { name: 'Mission complete!' });
  for (let i = 0; i < 3; i++) {
    await expect(card.or(offer).or(end).or(reward)).toBeVisible({
      timeout: 18000,
    });
    if (await reward.isVisible()) return;
    if (await card.isVisible()) await card.click();
    else if (await offer.isVisible()) await offer.click();
    else await end.click();
  }
  await expect(reward).toBeVisible();
}
export async function solve(page: Page, index: number, extra = '') {
  await executeSolution(page, index, extra);
  // A replay can go straight to its reward. Sample and activate an optional
  // repair skip in the same frame so it cannot disappear between two actions.
  await page.waitForFunction(
    () => {
      const skip = document.querySelector<HTMLButtonElement>('.repair-skip');
      if (skip && !matchMedia('(prefers-reduced-motion: reduce)').matches)
        skip.click();
      return !!skip || !!document.querySelector('.win-shade, [data-card]');
    },
    undefined,
    { polling: 'raf', timeout: 12000 },
  );
  await discoveriesBeforeReward(page);
  await expect(
    page.getByRole('heading', { name: 'Mission complete!' }),
  ).toBeVisible({ timeout: 12000 });
}
export async function reachBriefing(page: Page, index: number) {
  await openMap(page);
  await brief(page, 0);
  for (let i = 0; i < index; i++) {
    await start(page);
    await solve(page, i);
    await button(page, 'Next').click();
  }
}

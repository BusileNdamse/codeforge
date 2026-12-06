import { enterProfile } from './region-support';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
test('Play and Back navigate between accessible screens', async ({ page }) => {
  await page.goto('./');
  const heading = page.getByRole('heading', { level: 1 });
  await expect(heading).toHaveText('CodeForge');
  await expect(page.getByRole('contentinfo')).toContainText(
    'Your progress stays on this device.',
  );
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole('button', { name: 'Play' }).click();
  await enterProfile(page);
  await expect(heading).toHaveText('Awakening Lab');
  await expect(heading).toBeFocused();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.keyboard.press('Tab');
  await expect(
    page.getByRole('button', { name: 'Switch player' }),
  ).toBeFocused();
  const settings = page.getByRole('button', { name: 'Settings', exact: true });
  for (
    let i = 0;
    i < 30 && !(await settings.evaluate((el) => el === document.activeElement));
    i++
  )
    await page.keyboard.press('Tab');
  await expect(settings).toBeFocused();
  await page.keyboard.press('Enter');
  const destination = page.getByRole('button', {
    name: 'Title screen',
    exact: true,
  });
  for (
    let i = 0;
    i < 40 &&
    !(await destination.evaluate((el) => el === document.activeElement));
    i++
  )
    await page.keyboard.press('Tab');
  await expect(destination).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(heading).toHaveText('CodeForge');
  await expect(heading).toBeFocused();
});
test('the shell reloads and accepts keyboard input offline', async ({
  page,
  context,
}) => {
  await page.goto('./');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller)
      await new Promise<void>((resolve) => {
        navigator.serviceWorker.addEventListener(
          'controllerchange',
          () => resolve(),
          { once: true },
        );
      });
  });
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'CodeForge' })).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Play' })).toBeFocused();
  await page.keyboard.press('Space');
  await enterProfile(page);
  await expect(
    page.getByRole('heading', { name: 'Awakening Lab' }),
  ).toBeVisible();
});

import { fakeVoice } from './reach-support';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { captureLearning, saveLearningVideo } from './learning-support';
import { seedLab } from './save-support';
import { seedCanyon, canyonStop, island } from './canyon-support';
import { button, brief, start } from './region-support';

test.beforeEach(async ({ page }) => {
  await fakeVoice(page);
});
test.use({ hasTouch: true });
for (const canyon of [false, true])
  test(
    'swap a Fix it block and explain an extended plan in ' +
      (canyon ? 'can-08' : 'lab-06'),
    async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      if (canyon) {
        await seedCanyon(page, 13);
        await island(page);
        await button(page, 'Skip journey').click();
        await canyonStop(page, 7);
      } else {
        await seedLab(page);
        await brief(page, 5);
        await start(page);
      }
      await button(page, 'Skip Glitch').click();
      const rows = page.getByRole('treeitem');
      const row = rows.nth(canyon ? 2 : 1);
      const id = await row.getAttribute('data-id');
      if (canyon) {
        await row.focus();
        await row.press('Enter');
      } else await row.locator('.block-name').tap();
      await button(page, 'Swap').click();
      const picker = page.getByRole('region', { name: 'Swap for...' });
      await expect(picker).toBeVisible();
      await captureLearning(page, 'swap-' + (canyon ? 'canyon' : 'lab'));
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      const replacement = picker.getByRole('button', {
        name: canyon ? 'move' : 'turn left',
        exact: true,
      });
      if (canyon) {
        await expect(replacement).toBeFocused();
        await replacement.press('Enter');
      } else await replacement.tap();
      await expect(row).toHaveAttribute('data-id', id!);
      await expect(row).toHaveAccessibleName(canyon ? /^move,/ : /^turn left,/);
      await button(page, 'Undo').click();
      await button(page, 'Add move').click();
      await button(page, 'GO').click();
      await expect(page.locator('.world-view')).toHaveAttribute(
        'data-outcome',
        /world_failure|incomplete/,
      );
      await expect(page.getByText('Swap the wrong block.')).toBeVisible();
      await expect(page.locator('[data-added=true]')).toHaveCount(1);
      await captureLearning(page, 'hint-' + (canyon ? 'canyon' : 'lab'));
      await button(page, 'Undo').click();
      if (canyon) {
        await row.focus();
        await row.press('Space');
        await page.keyboard.press('ArrowLeft');
        await page.keyboard.press('Enter');
      } else {
        await row.locator('.block-name').click();
        await button(page, 'Swap').click();
        await picker
          .getByRole('button', { name: 'turn left', exact: true })
          .click();
      }
      await button(page, 'GO').click();
      await expect(page.locator('#win-title')).toBeVisible();
      if (!canyon) await saveLearningVideo(page, 'fix-it-lab-06');
    },
  );

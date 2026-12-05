import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { seedLab } from './save-support';
import { seedCanyon, canyonStop, island } from './canyon-support';
import { button, brief, start } from './region-support';

test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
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
      const row = rows.nth(canyon ? 1 : 2);
      const id = await row.getAttribute('data-id');
      if (canyon) {
        await row.focus();
        await row.press('Enter');
      } else await row.locator('.block-name').tap();
      const picker = page.getByRole('region', { name: 'Swap for...' });
      await expect(picker).toBeVisible();
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      await picker.getByRole('button', { name: 'move', exact: true }).click();
      await expect(row).toHaveAttribute('data-id', id!);
      await expect(row).toHaveAccessibleName(/^move,/);
      await button(page, 'Undo').click();
      await button(page, 'Add move').click();
      await button(page, 'GO').click();
      await expect(
        page.getByText(
          'Glitch hid a wrong block in my plan. Try changing one, not adding more!',
        ),
      ).toBeVisible();
      await expect(page.locator('[data-added=true]')).toHaveCount(1);
    },
  );

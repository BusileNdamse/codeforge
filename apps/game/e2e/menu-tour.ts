import { expect, type Page } from '@playwright/test';
import { button } from './region-support';
import { seedCanyon } from './canyon-support';

export async function visitMaps(
  page: Page,
  visit: (place: 'lab' | 'sky' | 'canyon' | 'grove') => Promise<void>,
  size = 'normal',
) {
  await seedCanyon(page, 13, true, ['can-08']);
  await button(page, 'Settings').click();
  await page.locator('button[data-choice="' + size + '"]').click();
  await button(page, 'Back to map').click();
  await visit('lab');
  await button(page, 'Sky map').click();
  await visit('sky');
  await page.getByRole('button', { name: /Loop Canyon/ }).click();
  await button(page, 'Skip journey').click();
  await visit('canyon');
  await button(page, 'Sky map').click();
  await page.getByRole('button', { name: /Explore Sensor Grove/ }).click();
  await button(page, 'Next').click();
  await button(page, 'Explore the beds').click();
  await expect(page.locator('[data-level=grove-01]')).toBeAttached();
  await visit('grove');
}

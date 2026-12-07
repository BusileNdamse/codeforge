import { test, expect } from '@playwright/test';
import { fakeVoice } from './reach-support';
import { seedLab } from './save-support';
import { button, brief, start, executeSolution } from './region-support';
import { advanceTo, holdClock, contrastPhases } from './playback-support';

test.use({
  viewport: { width: 390, height: 844 },
  reducedMotion: 'no-preference',
});
test('map, player and generator ending retain text contrast throughout CSS animations', async ({
  page,
}) => {
  test.setTimeout(90000);
  await fakeVoice(page);
  await page.clock.install();
  await seedLab(page, ['lab-03']);
  await contrastPhases(page, '.floor-grid');
  await brief(page, 2);
  await start(page);
  await button(page, 'Add move').click();
  await contrastPhases(page, '.go-command');
  await button(page, 'Map').click();
  await brief(page, 12);
  await start(page);
  await executeSolution(page, 12);
  await expect(button(page, 'Collect card')).toBeVisible({ timeout: 25000 });
  await holdClock(page);
  await button(page, 'Collect card').click();
  await advanceTo(page, page.locator('[data-ending="0"]'));
  await contrastPhases(page, '[data-ending="0"]', true);
});

test('celebration rays, sparkles and landing stars retain text contrast at every phase', async ({
  page,
}) => {
  await seedLab(page);
  await brief(page, 0);
  await start(page);
  await button(page, 'wave').click();
  await contrastPhases(page, '.celebration');
});

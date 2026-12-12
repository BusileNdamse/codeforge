import { expect, test } from '@playwright/test';
import { splitWords } from './control-labels';
import { layoutFonts } from './reach-support';
import { recordings } from './fixtures/mistake-plans';
import { enterMission } from './enter-mission';
import { button } from './region-support';
const sizes = [
  { width: 360, height: 640, size: 'extra' },
  { width: 390, height: 844, size: 'normal' },
] as const;
for (const { width, height, size } of sizes) {
  for (const [kind, { id }] of Object.entries(recordings)) {
    test(`coaching ${kind} at ${width} × ${height} ${size}`, async ({
      page,
    }, info) => {
      await page.setViewportSize({ width, height });
      await layoutFonts(page, info.project.name === 'wide-font');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(
        'http://127.0.0.1:5179/e2e/fixtures/mission.html?id=' +
          id +
          '&mistake=' +
          kind,
      );
      await page.evaluate((s) => {
        document.documentElement.dataset.textSize = s;
      }, size);
      await enterMission(page);
      await page.evaluate(() => document.fonts.ready.then(() => true));
      if (process.env.CODEFORGE_LINUX_FONTS === '1') {
        expect(
          await page.evaluate(() =>
            Array.from(document.fonts).some(
              (font) =>
                font.status === 'loaded' && font.family.includes('DejaVu'),
            ),
          ),
        ).toBe(true);
      }
      const folder = '../../evidence/step-16-1/after/' + width + '-' + size;
      if (process.env.CODEFORGE_CAPTURE_COACHING && kind === 'sensor') {
        await page
          .locator('.plan-lane')
          .screenshot({ path: folder + '/if-plan.png' });
        await page.locator('.whole-trigger').click();
        await page
          .locator('.whole-plan')
          .screenshot({ path: folder + '/if-whole.png' });
        await page.locator('.whole-plan button').first().click();
      }
      await button(page, 'GO').click();
      await expect(page.locator('.mistake-card')).toHaveAttribute(
        'data-mistake',
        kind,
        { timeout: 25000 },
      );
      expect(await splitWords(page)).toEqual([]);
      const strip = page.locator('.mistake-card'),
        board = page.locator('.world-view'),
        marks = board.locator('.mistake-marks');
      if (kind.startsWith('made')) {
        await expect(
          strip.locator('.made-badge [data-icon=notebook]'),
        ).toHaveCount(1);
        await expect(strip.locator('[data-icon=eye]')).toHaveCount(0);
      }
      await expect(strip.getByRole('button')).toHaveText([
        'Try again',
        'Next hint',
      ]);
      await expect(marks).toHaveAccessibleName(
        (await strip.getAttribute('aria-label')) ?? '',
      );
      const area = (await board.boundingBox())!,
        bar = (await strip.boundingBox())!;
      expect(bar.height, 'compact strip').toBeLessThanOrEqual(84);
      expect(area.height, 'board height').toBeGreaterThanOrEqual(120);
      expect(area.y + area.height, 'board above strip').toBeLessThanOrEqual(
        bar.y + 1,
      );
      for (const el of [
        marks.locator('[data-mark=bolt]'),
        marks.locator('[data-mark=target]'),
        ...(await marks.locator('text').all()),
      ]) {
        const b = (await el.boundingBox())!;
        expect(b.x).toBeGreaterThanOrEqual(area.x - 1);
        expect(b.y).toBeGreaterThanOrEqual(area.y - 1);
        expect(b.x + b.width).toBeLessThanOrEqual(area.x + area.width + 1);
        expect(b.y + b.height).toBeLessThanOrEqual(area.y + area.height + 1);
      }
      const plan = (await page.locator('.plan-lane').boundingBox())!;
      expect(bar.y + bar.height).toBeLessThanOrEqual(plan.y + 1);
      for (const control of [
        button(page, 'GO'),
        ...(await strip.getByRole('button').all()),
      ]) {
        await expect(control).toBeInViewport({ ratio: 1 });
        expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(
          48,
        );
      }
      if (kind === 'sensor') {
        const chip = page.locator('[data-goal=collect_all_batteries]');
        await expect(chip.locator('[data-icon=check]')).toBeVisible();
        await expect(chip).toHaveText('');
        await expect(chip.getByRole('button')).toHaveCount(0);
        await expect(chip.getByRole('img')).toHaveAccessibleName(/Batteries/i);
      }
      if (process.env.CODEFORGE_CAPTURE_COACHING) {
        console.log(
          'COACHING_LAYOUT',
          width,
          kind,
          Math.round(area.height),
          Math.round(bar.height),
        );
        await page.screenshot({ path: folder + '/' + kind + '.png' });
      }
    });
  }
}
test('coaching condition headers keep their pictures in both plans', async ({
  page,
}) => {
  const cases = [
    ['grove-02', 'if', 'battery', false],
    ['grove-03', 'if', 'path', false],
    ['grove-06', 'if', 'path', true],
    ['grove-08', 'while', 'target', true],
    ['grove-12', 'while', 'box', true],
  ] as const;
  for (const [id, type, sensor, negated] of cases) {
    await page.goto(
      'http://127.0.0.1:5179/e2e/fixtures/mission.html?id=' +
        id +
        '&solution=1',
    );
    await enterMission(page);
    const header = page
      .locator('[data-kind="' + type + '"] .condition-picture')
      .first();
    await expect(header.locator('svg')).toHaveCount(2);
    await expect(header.locator('[data-icon=eye]')).toBeVisible();
    await expect(header.locator('[data-icon="' + sensor + '"]')).toBeVisible();
    await expect(header).toHaveText(negated ? 'not' : '');
    await page.locator('.whole-trigger').click();
    const whole = page.locator('.whole-plan .condition-picture').first();
    await expect(whole.locator('[data-icon=eye]')).toBeVisible();
    await expect(whole.locator('[data-icon="' + sensor + '"]')).toBeVisible();
    await expect(whole).toHaveText(negated ? 'not' : '');
  }
});

import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
import { env } from 'node:process';
import { wideFont } from './reach-support';
import { seedCanyon } from './canyon-support';
import { button, mapAction } from './region-support';
import { sensorGrove } from '@codeforge/content/sensor-grove';

test.use({ baseURL: 'http://127.0.0.1:5180', reducedMotion: 'reduce' });
test.beforeEach(async ({ page }, info) => {
  if (env.CODEFORGE_WIDE_FONT || info.project.name === 'wide-font')
    await wideFont(page);
});
async function enter(page: Page, size = 'normal') {
  await seedCanyon(page, 13);
  await mapAction(page, 'Settings');
  await page.getByLabel('Text size').selectOption(size);
  await button(page, 'Back to map').click();
  await button(page, 'Sky map').click();
  await page.getByRole('button', { name: /Explore Sensor Grove/ }).click();
  await expect(
    page.getByRole('heading', { name: 'Sensor Grove', exact: true }),
  ).toBeVisible();
}
async function add(page: Page, name: string) {
  await button(page, 'Add ' + name).click();
}
async function repair(page: Page) {
  await page.locator('.block-name').filter({ hasText: 'on a crate' }).click();
  await button(page, 'on a battery').click();
}
async function solve(page: Page, i: number) {
  if (i === 0) {
    for (const line of sensorGrove[0]!.referenceSolution.split('\n'))
      await add(page, line.replace('()', '').replace(/_/g, ' '));
  } else if (i === 1) {
    await add(page, 'move');
    await add(page, 'if');
    await add(page, 'pick up');
    await button(page, 'Add after this block').click();
    await add(page, 'move');
    await add(page, 'wave');
  } else if (i === 2) {
    await add(page, 'turn left');
    await add(page, 'if / else');
    await add(page, 'move');
    await button(page, 'Add inside else').click();
    await add(page, 'turn right');
    await add(page, 'turn right');
    await add(page, 'move');
  } else await repair(page);
  await button(page, 'GO').click();
  await page.clock.fastForward(30000);
}
for (const [width, height] of [
  [360, 640],
  [640, 360],
  [390, 844],
  [844, 390],
  [1280, 800],
  [800, 1280],
] as const)
  for (const size of ['normal', 'extra'])
    test(
      'four Grove missions at ' + width + 'x' + height + ' ' + size,
      async ({ page }) => {
        test.setTimeout(110000);
        await page.setViewportSize({ width, height });
        await page.clock.install();
        await enter(page, size);
        await expect(page.locator('.grove-map li')).toHaveCount(13);
        await expect(page.locator('.grove-map li button:enabled')).toHaveCount(
          1,
        );
        await page.locator('[data-level="grove-01"] button').click();
        for (const [i, l] of sensorGrove.entries()) {
          if (i === 3) await button(page, 'Skip Glitch').click();
          await expect(
            page
              .getByRole('heading', { name: l.messages!.title!, exact: true })
              .first(),
          ).toBeVisible();
          await expect(button(page, 'Add while')).toHaveCount(0);
          await expect(button(page, 'Add if / else')).toHaveCount(
            i >= 2 ? 1 : 0,
          );
          await solve(page, i);
          const reward = page.locator('.success-overlay'),
            next = reward.getByRole('button', { name: 'Next', exact: true });
          await expect(reward).toBeInViewport({ ratio: 1 });
          await expect(next).toBeFocused();
          await expect(next).toBeInViewport({ ratio: 1 });
          await next.click();
        }
        await expect(page.locator('.grove-map li button:enabled')).toHaveCount(
          4,
        );
      },
    );
const evidence = async (page: Page, name: string) => {
  if (
    env.CODEFORGE_GROVE_EVIDENCE &&
    test.info().project.name !== 'wide-font' &&
    !env.CODEFORGE_WIDE_FONT
  )
    await page.screenshot({
      path: '../../docs/screenshots/step-13a/' + name + '.png',
    });
};
test('world preview, ordered playback, second-world failure and condition Python pass axe', async ({
  page,
}) => {
  test.setTimeout(110000);
  await page.setViewportSize({ width: 390, height: 844 });
  await enter(page);
  const file = page.waitForEvent('download');
  await button(page, 'Take home bolt_grove.py').click();
  const kit = await file;
  expect(kit.suggestedFilename()).toBe('bolt_grove.py');
  const script = await readFile((await kit.path())!, 'utf8');
  for (const l of sensorGrove)
    expect(script).toContain('def ' + l.id.replace('-', '_') + '():');
  if (env.CODEFORGE_GROVE_EVIDENCE && test.info().project.name === 'isolated')
    await kit.saveAs('../../evidence/step-13a/bolt_grove.py');
  const audit = async () =>
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await audit();
  await page.locator('[data-level="grove-01"] button').click();
  await button(page, 'World 2').click();
  await expect(button(page, 'World 2')).toHaveAttribute('aria-pressed', 'true');
  await add(page, 'move');
  await add(page, 'move');
  await page.clock.install();
  await button(page, 'GO').click();
  await page.clock.runFor(880);
  await expect(button(page, 'World 1')).toHaveAttribute('data-met', 'true');
  await evidence(page, 'world-strip');
  await page.clock.fastForward(4000);
  await expect(page.locator('.missing-goal')).toContainText('World 2:');
  await expect(page.locator('.missing-goal')).toBeInViewport({ ratio: 1 });
  await expect(button(page, 'World 2')).toHaveAttribute('aria-pressed', 'true');
  await audit();
  await evidence(page, 'world-two');
  await button(page, 'Clear').click();
  await solve(page, 0);
  await button(page, 'Next').click();
  await solve(page, 1);
  await button(page, 'Next').click();
  await add(page, 'repeat');
  await add(page, 'if / else');
  await add(page, 'move');
  await button(page, 'Add inside else').click();
  await add(page, 'turn right');
  await button(page, 'Code').filter({ visible: true }).click();
  await expect(
    page.locator('.python-line code').filter({ hasText: 'if path_clear():' }),
  ).toHaveCount(1);
  await audit();
  await page.setViewportSize({ width: 1080, height: 920 });
  await page.locator('.block-tree').scrollIntoViewIfNeeded();
  await evidence(page, 'condition-python');
});

for (const bug of ['negation', 'branches', 'whileStop'])
  test('swap picker repairs ' + bug, async ({ page }) => {
    await page.goto('http://127.0.0.1:5179/e2e/fixtures/grove.html?bug=' + bug);
    await page.clock.install();
    await expect(page.locator('.block-name').first()).toBeVisible();
    await button(page, 'GO').click();
    await page.clock.fastForward(16000);
    const missing = page.locator('.missing-goal');
    await expect(missing).toContainText(
      bug === 'whileStop' ? 'Check when the while should stop.' : 'World',
    );
    await page
      .locator('.block-name')
      .filter({
        hasText:
          bug === 'negation'
            ? 'while at the goal'
            : bug === 'branches'
              ? 'if / else'
              : 'while path is clear',
      })
      .click();
    const slots = page.locator('.swap-picker button');
    for (const size of await slots.evaluateAll((nodes) =>
      nodes.map((node) => ({
        width: node.getBoundingClientRect().width,
        height: node.getBoundingClientRect().height,
      })),
    )) {
      expect(size.width).toBeGreaterThanOrEqual(48);
      expect(size.height).toBeGreaterThanOrEqual(48);
    }
    await button(
      page,
      bug === 'negation'
        ? 'not'
        : bug === 'branches'
          ? 'Swap the branches'
          : 'on a crate',
    ).click();
    await button(page, 'GO').click();
    await page.clock.fastForward(16000);
    await expect(page.getByRole('heading', { name: 'Finished' })).toBeVisible();
  });

test('the preview gate requires the canyon boss', async ({ page }) => {
  await seedCanyon(page, 12);
  await button(page, 'Sky map').click();
  const island = page.getByRole('button', { name: /Sensor Grove/ });
  await expect(island).toHaveAttribute('aria-disabled', 'true');
  await expect(island).toContainText('Finish Loop Canyon');
});
test.describe('public build', () => {
  test.use({ baseURL: 'http://127.0.0.1:4173' });
  test('the grove stays hidden even after the canyon boss', async ({
    page,
  }) => {
    await seedCanyon(page, 13);
    await button(page, 'Sky map').click();
    await expect(page.getByRole('heading', { name: 'Sky map' })).toBeVisible();
    await expect(
      page.getByRole('button', { name: /Sensor Grove/ }),
    ).toHaveCount(0);
    await expect(
      page.getByRole('button', { name: /Uncharted island/ }),
    ).toHaveAttribute('aria-disabled', 'true');
  });
});

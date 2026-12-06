import { fakeVoice } from './reach-support';
import { clearPlan } from './region-support';
import {
  captureCompactBoss,
  checkWinBudget,
  measureWinBolt,
  checkBoltHeight,
} from './win-budget';
import { enterMission } from './enter-mission';
import { showPython } from './region-support';
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
import { env } from 'node:process';
import { wideFont } from './reach-support';
import { seedCanyon } from './canyon-support';
import { button, mapAction } from './region-support';
import { seedReviews, calendar } from './learning-support';
import { contrastPhases } from './playback-support';
import { familiarBossPlan, sensorGrove } from '@codeforge/content/sensor-grove';

test.beforeEach(async ({ page }) => {
  await fakeVoice(page);
});
test.use({ reducedMotion: 'reduce' });
test.beforeEach(async ({ page }, info) => {
  if (env.CODEFORGE_WIDE_FONT || info.project.name === 'wide-font')
    await wideFont(page);
});
async function enter(page: Page, size = 'normal') {
  await seedCanyon(page, 13);
  await mapAction(page, 'Settings');
  await page.locator('button[data-choice="' + size + '"]').click();
  await button(page, 'Map').click();
  await button(page, 'Sky map').click();
  await page.getByRole('button', { name: /Explore Sensor Grove/ }).click();
  await button(page, 'Next').click();
  if (page.viewportSize()?.width === 390 && size === 'normal')
    await evidence(page, 'opening');
  await button(page, 'Explore the beds').click();
  await expect(
    page.getByRole('heading', { name: 'Sensor Grove', exact: true }),
  ).toBeVisible();
}
async function add(page: Page, name: string) {
  await button(page, 'Add ' + name).click();
}
const phrases: Record<string, string> = {
  path_clear: 'path is clear',
  on_battery: 'on a battery',
  on_crate: 'on a box',
  carrying_crate: 'holding a box',
  at_goal: 'at the goal',
};
async function buildPlan(page: Page, source: string) {
  const headers: string[] = [];
  const lines = source.split('\n');
  for (const [i, line] of lines.entries()) {
    const depth = line.search(/\S/) / 4,
      token = line.trim();
    if (headers.length > depth) {
      const row = page.locator('[data-row="' + headers[depth] + '"]');
      await row.locator('.block-name').click();
      if (token === 'else:') {
        await button(page, 'Add inside else').click();
        headers.length = depth + 1;
        continue;
      }
      if (
        await row.locator('..').evaluate((n) => !n.classList.contains('repeat'))
      )
        await button(page, 'Add after this block').click();
      headers.length = depth;
    }
    if (token.startsWith('for ')) {
      await add(page, 'repeat');
      const row = page.locator('[data-row][aria-selected=true]');
      headers.push((await row.getAttribute('data-row'))!);
      const count = Number(/range\((\d+)\)/.exec(token)![1]);
      for (let n = 3; n < count; n++)
        await row.getByRole('button', { name: 'One time more' }).click();
    } else if (/^(if|while) /.test(token)) {
      const arms =
        lines
          .slice(i + 1)
          .find((l) => l.search(/\S/) <= depth * 4)
          ?.trim() === 'else:';
      const kind = token.startsWith('while')
        ? 'while'
        : arms
          ? 'if / else'
          : 'if';
      await add(page, kind);
      const row = page.locator('[data-row][aria-selected=true]');
      headers.push((await row.getAttribute('data-row'))!);
      const sensor = /(\w+)\(\):$/.exec(token)![1]!;
      if (sensor !== (kind === 'if' ? 'on_battery' : 'path_clear')) {
        await row.locator('.block-name').click();
        await button(page, 'Eye check').click();
        await button(page, phrases[sensor]!).click();
      }
      if (token.includes('not ')) {
        await row.locator('.block-name').click();
        await button(page, 'Eye check').click();
        await button(page, 'not').click();
      }
    } else await add(page, token.replace('()', '').replace(/_/g, ' '));
  }
}
async function solve(page: Page, i: number) {
  const l = sensorGrove[i]!;
  if (l.bugKind) {
    await page
      .locator(
        '.block-node.if > .block-row .block-name,.block-node.while > .block-row .block-name',
      )
      .first()
      .click();
    await button(page, 'Swap').click();
    await button(
      page,
      l.bugKind === 'sensor'
        ? 'on a battery'
        : l.bugKind === 'branches'
          ? 'Swap the branches'
          : 'not',
    ).click();
  } else await buildPlan(page, l.referenceSolution);
  await button(page, 'GO').click();
  await page.clock.fastForward(120000);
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
      'thirteen Grove missions at ' + width + 'x' + height + ' ' + size,
      async ({ page }) => {
        test.setTimeout(240000);
        await measureWinBolt(page);
        await page.setViewportSize({ width, height });
        await page.clock.install();
        await enter(page, size);
        await expect(page.locator('.atlas-grove h1')).toHaveCSS(
          'hyphens',
          'none',
        );
        await expect(page.locator('.grove-map li')).toHaveCount(13);
        if (width === 360 || width === 390) {
          const stops = await page
            .locator('.grove-map li button')
            .evaluateAll((nodes) =>
              nodes.map((node) => {
                const rect = node.getBoundingClientRect();
                const number = node
                  .querySelector('.stop-number')!
                  .getBoundingClientRect();
                const art = node
                  .querySelector('.grove-bed')!
                  .getBoundingClientRect();
                return {
                  w: rect.width,
                  h: rect.height,
                  number: number.width,
                  art: art.width,
                };
              }),
            );
          for (const stop of stops) {
            expect(stop.w).toBeGreaterThanOrEqual(48);
            expect(stop.h).toBeGreaterThanOrEqual(48);
            expect(stop.w).toBe(stop.h);
            expect(stop.number).toBeGreaterThan(0);
            expect(stop.art).toBeGreaterThan(30);
          }
          expect(stops[0]!.h).toBeGreaterThan(stops[1]!.h);
          expect(stops[12]!.h).toBeGreaterThan(stops[1]!.h);
        }
        await expect(
          page.locator('.grove-map li button[aria-disabled=false]'),
        ).toHaveCount(1);
        await page.locator('[data-level="grove-01"] button').click();
        for (const [i, l] of sensorGrove.entries()) {
          await enterMission(page);
          if (l.bugKind) await button(page, 'Skip Glitch').click();
          await expect(
            page
              .getByRole('heading', { name: l.messages!.title!, exact: true })
              .first(),
          ).toBeVisible();
          await expect(button(page, 'Add while')).toHaveCount(i >= 7 ? 1 : 0);
          await expect(button(page, 'Add if / else')).toHaveCount(
            i >= 2 ? 1 : 0,
          );
          await solve(page, i);
          const reward = page.locator('.success-overlay'),
            next = reward.getByRole('button', { name: 'Next', exact: true });
          await expect(reward.locator('#win-title')).toBeVisible();
          for (const heading of await reward.getByRole('heading').all())
            await expect(heading).toHaveCSS('hyphens', 'none');
          await checkWinBudget(reward);
          if (l.boss && width === 360 && size === 'extra')
            await captureCompactBoss(page, l.id);
          await checkBoltHeight(reward.locator('.win-room'));
          await expect(reward).toBeInViewport({ ratio: 1 });
          await expect(next).toBeFocused();
          await expect(next).toBeInViewport({ ratio: 1 });
          await next.click();
        }
        await expect(
          page.getByRole('heading', { name: 'Works in a new grove' }),
        ).toBeVisible();
        const capture = width === 390 && height === 844 && size === 'normal';
        if (capture) await evidence(page, 'bonus-star');
        await button(page, 'Next').click();
        await expect(page.getByText('I can look before I move.')).toBeVisible();
        if (capture) {
          await expect(page.locator('.grove-ending h1')).toHaveCSS(
            'hyphens',
            'none',
          );
          await evidence(page, 'ending');
          await page.emulateMedia({ reducedMotion: 'no-preference' });
          await contrastPhases(page, '.grove-ending');
          await page.emulateMedia({ reducedMotion: 'reduce' });
        }
        await button(page, 'Back to the grove').click();
        await expect(
          page.locator('.grove-map li button[aria-disabled=false]'),
        ).toHaveCount(13);
        await expect(page.locator('.grove-map li[data-lit=true]')).toHaveCount(
          13,
        );
        if (capture) {
          await evidence(page, 'repaired-beds');
          await page.locator('[data-level="grove-boss"] button').click();
          await enterMission(page);
          await buildPlan(page, familiarBossPlan);
          await button(page, 'GO').click();
          await page.clock.fastForward(120000);
          await button(page, 'Next').click();
          await expect(
            page.getByText(/The three mission worlds are solved/),
          ).toBeVisible();
          await expect(
            page.getByRole('heading', { name: 'Works in a new grove' }),
          ).toHaveCount(0);
          expect((await new AxeBuilder({ page }).analyze()).violations).toEqual(
            [],
          );
          await evidence(page, 'unseen-miss');
          await button(page, 'Next').click();
          await button(page, 'Back to the grove').click();
          await expect(
            page
              .locator('[data-level="grove-boss"]')
              .getByRole('img', { name: 'Works in a new grove' }),
          ).toBeVisible();
        }
      },
    );
const evidence = async (page: Page, name: string) => {
  if (
    env.CODEFORGE_GROVE_RELEASE_EVIDENCE &&
    test.info().project.name !== 'wide-font' &&
    !env.CODEFORGE_WIDE_FONT
  )
    await page.screenshot({
      path:
        (['world-strip', 'world-two'].includes(name)
          ? '../../evidence/step-13b/'
          : '../../docs/screenshots/step-13b/') +
        name +
        '.png',
    });
};
test('world preview, ordered playback, second-world failure and condition Python pass axe', async ({
  page,
}) => {
  test.setTimeout(110000);
  await page.setViewportSize({ width: 390, height: 844 });
  await enter(page);
  await button(page, 'Settings').click();
  await page.locator('summary').filter({ hasText: 'Take-home' }).click();
  const file = page.waitForEvent('download');
  await button(page, 'Grove code').click();
  const kit = await file;
  await button(page, 'Map').click();
  expect(kit.suggestedFilename()).toBe('bolt_grove.py');
  const script = await readFile(await kit.path(), 'utf8');
  for (const l of sensorGrove)
    expect(script).toContain('def ' + l.id.replace('-', '_') + '():');
  if (
    env.CODEFORGE_GROVE_RELEASE_EVIDENCE &&
    test.info().project.name === 'isolated'
  )
    await kit.saveAs('../../evidence/step-13b/bolt_grove.py');
  const audit = async () =>
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await audit();
  await page.locator('[data-level="grove-01"] button').click();
  await enterMission(page);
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
  await clearPlan(page);
  await solve(page, 0);
  await button(page, 'Next').click();
  await enterMission(page);
  await buildPlan(page, 'move()\npick_up()\nmove()\nmove()');
  await button(page, 'GO').click();
  await page.clock.fastForward(60000);
  await expect(page.locator('.missing-goal')).toContainText(
    'World 2: Check for a battery before grabbing.',
  );
  await clearPlan(page);
  await solve(page, 1);
  await button(page, 'Next').click();
  await enterMission(page);
  await add(page, 'repeat');
  await add(page, 'if / else');
  await add(page, 'move');
  await button(page, 'Add inside else').click();
  await add(page, 'turn right');
  await showPython(page);
  await expect(
    page.locator('.python-line code').filter({ hasText: 'if path_clear():' }),
  ).toHaveCount(1);
  await audit();
  await page.setViewportSize({ width: 1080, height: 920 });
  await page.locator('.block-tree').scrollIntoViewIfNeeded();
  await expect(page.locator('.else-python code')).toHaveText('    else:', {
    useInnerText: false,
  });
  expect(await page.locator('.python-line code').allTextContents()).toContain(
    '        move()',
  );
  await evidence(page, 'condition-python');
  if (
    env.CODEFORGE_TIDY_EVIDENCE &&
    !env.CODEFORGE_WIDE_FONT &&
    test.info().project.name === 'isolated'
  )
    await page.screenshot({
      path: '../../docs/screenshots/step-13-1/python-after.png',
    });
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
      bug === 'whileStop' ? 'Check when to stop.' : 'World',
    );
    await page
      .locator('.block-name')
      .filter({
        hasText:
          bug === 'negation'
            ? 'while at the goal'
            : bug === 'branches'
              ? 'if path is clear … else'
              : 'while path is clear',
      })
      .click();
    await button(page, 'Swap').click();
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
          : 'on a box',
    ).click();
    await button(page, 'GO').click();
    await page.clock.fastForward(16000);
    await expect(page.getByRole('heading', { name: 'Finished' })).toBeVisible();
  });

test('a due sensing review revisits the eye check without clearing a campaign bed', async ({
  page,
}) => {
  await seedCanyon(page, 13);
  await calendar(page, 3);
  await seedReviews(page, ['condition.branch']);
  await expect(page.locator('.atlas-sky')).toBeVisible();
  await page.getByRole('button', { name: /Explore Sensor Grove/ }).click();
  await button(page, 'Skip opening').click();
  await button(page, 'Try a Grove maintenance mission').click();
  await enterMission(page);
  await page.clock.install();
  await buildPlan(page, 'move()\nif on_battery():\n    pick_up()');
  await button(page, 'GO').click();
  await page.clock.fastForward(60000);
  await expect(page.getByText('5 credits', { exact: true })).toBeVisible();
  await button(page, 'Next').click();
  await expect(page.locator('.grove-map li[data-lit=true]')).toHaveCount(0);
});
test('the Grove gate requires the canyon boss', async ({ page }) => {
  await seedCanyon(page, 12);
  await button(page, 'Sky map').click();
  const island = page.getByRole('button', { name: /Sensor Grove/ });
  await expect(island).toHaveAttribute('aria-disabled', 'true');
  await expect(island.locator('.sky-lock')).toBeVisible();
  await expect(island).toHaveAccessibleDescription(/Finish Loop Canyon/);
});
test.describe('public build', () => {
  test.use({ baseURL: 'http://127.0.0.1:4173' });
  test('the grove opens after the canyon boss', async ({ page }) => {
    await seedCanyon(page, 13);
    await button(page, 'Sky map').click();
    await expect(page.getByRole('heading', { name: 'Sky map' })).toBeVisible();
    await expect(
      page.getByRole('button', { name: /Sensor Grove/ }),
    ).toHaveAttribute('aria-disabled', 'false');
    await page.getByRole('button', { name: /Explore Sensor Grove/ }).click();
    await expect(button(page, 'Skip opening')).toBeVisible();
  });
});

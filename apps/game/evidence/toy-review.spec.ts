import { enterMission } from '../e2e/enter-mission';
import { test, expect, type Page } from '@playwright/test';
import {
  button,
  brief,
  start,
  discoveriesBeforeReward,
} from '../e2e/region-support';
import { holdClock, advanceTo } from '../e2e/playback-support';
import { seedLab } from '../e2e/save-support';
import { recordReview } from './record-review';
import { awakeningLab } from '@codeforge/content';
const folder = '../../docs/screenshots/step-14b/';
async function open(page: Page, id: string, solution = false) {
  await page.goto(
    '/e2e/fixtures/mission.html?id=' + id + (solution ? '&solution=1' : ''),
  );
  await enterMission(page);
}
async function shot(page: Page, name: string) {
  const png = await page.screenshot({ path: folder + name + '.png' });
  expect(png.readUInt32BE(16)).toBe(390);
  expect(png.readUInt32BE(20)).toBe(844);
  expect(png.length).toBeLessThanOrEqual(300000);
  return png;
}
for (const [region, id] of [
  ['lab', 'lab-boss'],
  ['canyon', 'can-04'],
  ['grove', 'grove-05'],
] as const) {
  test(
    region + ' uses the full phone viewport in both views',
    async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await open(page, id, true);
      const board = page.locator('.toy-surface');
      await expect(board).toHaveAttribute('data-blend', '1');
      const toy = await shot(page, region + '-toy');
      await button(page, 'Settings').click();
      await page.locator('button[data-choice="simple"]').click();
      await button(page, 'Done').click();
      await expect(board).toHaveAttribute('data-blend', '0');
      const flat = await shot(page, region + '-simple');
      expect(toy.equals(flat)).toBeFalsy();
    },
  );
}
test('short plans give the remaining phone height to the board', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const id of ['can-04', 'lab-10']) {
    await open(page, id, true);
    const space = await page.locator('.program-scroll').evaluate((el) => ({
      unused:
        el.getBoundingClientRect().bottom -
        el.querySelector('.block-editor')!.getBoundingClientRect().bottom,
      board: document.querySelector('.board')!.getBoundingClientRect().height,
    }));
    console.log('PHONE_LAYOUT', id, space);
    expect(space.unused).toBeLessThanOrEqual(8);
    if (id === 'lab-10') await shot(page, 'holes-plan');
  }
});
test('the boss card uses the board artwork and the drawn Glitch', async ({
  page,
}) => {
  await page.goto('/e2e/fixtures/mission.html?id=lab-boss');
  await expect(page.locator('.card-messenger .gremlin')).toBeVisible();
  await shot(page, 'generator-card');
});
test('generator actions and pit recovery', async ({ page }) => {
  await page.clock.install();
  await open(page, 'lab-boss', true);
  await holdClock(page);
  await button(page, 'GO').click();
  for (const [tag, selector, ms] of [
    ['generator-hop', '[data-action=move_forward]', 150],
    ['generator-battery', '[data-action=pick_up][data-batteries="1"]', 140],
    ['generator-cargo', '[data-action=move_forward][data-carrying=true]', 135],
    ['generator-wave', '[data-action=wave]', 120],
    ['generator-win', '[data-outcome=success]', 0],
  ] as const) {
    await advanceTo(page, page.locator('.toy-surface' + selector));
    await page.clock.runFor(ms);
    await shot(page, tag);
  }
  await open(page, 'lab-10');
  await button(page, 'Add move').click();
  await page.clock.runFor(650);
  await button(page, 'GO').click();
  await advanceTo(page, page.locator('[data-failure=fell_in_hole]'));
  await page.clock.runFor(215);
  await expect(page.locator('.toy-surface')).toHaveAttribute('data-blend', '1');
  await shot(page, 'hole-fall');
});
test('lamp and wave ring on their actual tiles', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const thumbs: string[] = [];
  for (const id of ['lab-02', 'lab-03']) {
    await open(page, id);
    const level = awakeningLab.find((l) => l.id === id)!;
    const goal = level.world.goals.find(
      (g) => g.type === 'reach' || (g.type === 'wave' && g.x !== undefined),
    )!;
    if (!('x' in goal) || goal.x === undefined || goal.y === undefined)
      throw Error(id);
    const thumb = await page.locator('.toy-surface').evaluate(
      (el, goal) => {
        const canvas = el.querySelector('canvas')!,
          rect = canvas.getBoundingClientRect();
        const matrix = new DOMMatrix(
          getComputedStyle(el.querySelector('.projected-grid')!).transform,
        );
        const center = matrix.transformPoint({
            x: 48 * (goal.x + 0.5),
            y: 48 * (goal.y + 0.5),
          }),
          scale = canvas.width / rect.width,
          side = (matrix.a - matrix.c) * 48 * 1.15;
        const crop = document.createElement('canvas');
        crop.width = 320;
        crop.height = 320;
        crop
          .getContext('2d')!
          .drawImage(
            canvas,
            (center.x - side / 2) * scale,
            (center.y - side * 0.59) * scale,
            side * scale,
            side * scale,
            0,
            0,
            320,
            320,
          );
        return crop.toDataURL();
      },
      { x: goal.x, y: goal.y },
    );
    thumbs.push(thumb);
  }
  await page.setContent(
    '<meta name="viewport" content="width=device-width"><style>*{box-sizing:border-box}body{margin:0;background:#f9efd8;color:#193c40;font:18px system-ui;display:grid;align-content:center;height:100vh}main{display:flex;gap:6px;padding:10px}figure{margin:0;min-width:0;flex:1}img{width:100%;border-radius:12px}figcaption{text-align:center;margin-top:10px}</style><main>' +
      thumbs
        .map(
          (img, i) =>
            '<figure><img src="' +
            img +
            '"><figcaption>' +
            ['Reach the lamp', 'Wave at the ring'][i] +
            '</figcaption></figure>',
        )
        .join('') +
      '</main>',
  );
  await shot(page, 'lamp-and-ring');
});
test('phone recording from opening to reward', async ({ browser, baseURL }) => {
  await recordReview(
    browser,
    baseURL!,
    '../../evidence/step-14b',
    'build-and-run.webm',
    async (page, clips) => {
      await seedLab(page, ['lab-03']);
      await brief(page, 2);
      const from = Date.now();
      await start(page);
      await page.waitForTimeout(1100);
      await button(page, 'Add move').click();
      await expect(page.locator('.toy-surface')).toHaveAttribute(
        'data-blend',
        '0',
      );
      for (const command of ['move', 'move', 'wave'])
        await button(page, 'Add ' + command).click();
      await button(page, 'GO').click();
      await discoveriesBeforeReward(page);
      await page.waitForTimeout(850);
      clips.push([from, Date.now()]);
    },
  );
});

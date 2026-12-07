import { enterMission } from './enter-mission';
import { test, expect } from '@playwright/test';
import { env } from 'node:process';
import { fakeVoice } from './reach-support';
test.use({ viewport: { width: 390, height: 844 } });
test('campaign, practice and running plans use the board-first layout', async ({
  page,
}) => {
  await fakeVoice(page);
  const checkTargets = async () => {
    const undersized = await page
      .locator('main button:visible, main select:visible')
      .evaluateAll((nodes) =>
        nodes
          .filter((node) => {
            const rect = node.getBoundingClientRect();
            const minimum = node.matches('.plan-lane .block-name') ? 32 : 48;
            return rect.width < minimum || rect.height < minimum;
          })
          .map(
            (node) =>
              node.getAttribute('aria-label') ?? node.textContent?.trim(),
          ),
      );
    expect(undersized).toEqual([]);
  };
  const shot = async (name: string) => {
    await checkTargets();
    if (env.CODEFORGE_14A_EVIDENCE)
      await page.screenshot({
        path: '../../docs/screenshots/step-14a/' + name + '.png',
      });
  };
  const card = async (id: string, solution = false) => {
    await page.goto(
      'http://127.0.0.1:5179/e2e/fixtures/mission.html?id=' +
        id +
        (solution ? '&solution=1' : ''),
    );
    await expect(page.locator('.mission-card')).toBeVisible();
  };
  const play = () => enterMission(page);
  await card('lab-boss', true);
  await shot('boss-card');
  await play();
  const board = page.locator('.world-view');
  const box = await page.locator('.board').boundingBox();
  expect(box!.height).toBeGreaterThan(340);
  await expect(page.locator('[data-row]')).toHaveCount(16);
  await expect(page.locator('[data-row]').last()).toBeInViewport({ ratio: 1 });
  const tiles = await page
    .locator('.palette button')
    .evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect().height));
  expect(Math.min(...tiles)).toBeGreaterThanOrEqual(56);
  expect(
    (await page.getByRole('button', { name: 'GO', exact: true }).boundingBox())!
      .height,
  ).toBeGreaterThanOrEqual(64);
  for (const control of await page.locator('.transport-row > button').all())
    await expect(control).toBeInViewport({ ratio: 1 });
  await shot('generator-plan');
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 10000));
  await page.getByRole('button', { name: 'GO', exact: true }).click();
  for (
    let i = 0;
    i < 160 && (await board.getAttribute('data-carrying')) !== 'true';
    i++
  )
    await page.clock.runFor(64);
  await expect(board).toHaveAttribute('data-carrying', 'true');
  const pickupFrame = await board.getAttribute('data-frame-index');
  for (
    let i = 0;
    i < 40 && (await board.getAttribute('data-frame-index')) === pickupFrame;
    i++
  )
    await page.clock.runFor(32);
  await expect(board).not.toHaveAttribute('data-frame-index', pickupFrame!);
  await expect(board).toHaveAttribute('data-carrying', 'true');
  await expect(board).toHaveAttribute('data-batteries', '2');
  await expect(page.getByRole('button', { name: 'Stop' })).toBeVisible();
  await expect(page.locator('[data-done=true]').first()).toBeVisible();
  await expect(page.locator('[aria-current=step]').first()).toBeVisible();
  await shot('carrying');
  await card('lab-boss');
  await play();
  await page.getByRole('button', { name: 'Add move', exact: true }).click();
  await page.getByRole('button', { name: 'GO', exact: true }).click();
  await page.clock.fastForward(3000);
  await expect(page.locator('.board-toast')).toBeInViewport({ ratio: 1 });
  await shot('not-yet');
  await page.getByRole('button', { name: 'Show me where' }).click();
  await expect(page.locator('.target-pulse').first()).toBeVisible();
  for (const [id, cardName, name] of [
    ['lab-boss-small', '', 'practice'],
    ['can-04', 'loop-card', 'loop'],
    ['lab-10', 'holes-card', 'holes'],
  ] as const) {
    await card(id, true);
    if (cardName) await shot(cardName);
    await play();
    await expect(board).toBeVisible();
    await shot(name);
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  await card('lab-boss', true);
  await play();
  expect((await board.locator('canvas').boundingBox())!.height).toBeGreaterThan(
    400,
  );
  await shot('desktop');
});

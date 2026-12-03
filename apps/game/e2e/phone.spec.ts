import { expect, test, type Page } from '@playwright/test';
import { openWorkshop } from './workshop-support';
test.use({ viewport: { width: 390, height: 844 } });
async function longProgram(page: Page) {
  await openWorkshop(page, 'blocks');
  await page
    .getByLabel('Practice world')
    .selectOption({ label: 'Hole crossing' });
  await page.getByRole('button', { name: 'Text', exact: true }).click();
  await page.getByLabel('ForgeScript code').fill('turn_left()\n'.repeat(12));
  await page.getByRole('button', { name: 'Blocks', exact: true }).click();
}
test('phone keeps the canvas and all twelve executing blocks in view', async ({
  page,
}) => {
  await longProgram(page);
  const observation = page.evaluate(
    () =>
      new Promise<{ frames: number; misses: number[] }>((resolve) => {
        const seen = new Set<number>(),
          misses: number[] = [];
        function sample() {
          const world = document.querySelector<HTMLElement>('.world-view')!;
          if (world.dataset.frameKind === 'action') {
            const index = Number(world.dataset.frameIndex);
            seen.add(index);
            const block = document
              .querySelector('[aria-current=step]')
              ?.getBoundingClientRect();
            const canvas = world
              .querySelector('canvas')!
              .getBoundingClientRect();
            const clip = document
              .querySelector('.program-scroll')!
              .getBoundingClientRect();
            if (
              !block ||
              block.top < clip.top - 1 ||
              block.bottom > clip.bottom + 1 ||
              canvas.top < 0 ||
              canvas.bottom > innerHeight
            )
              misses.push(index);
          }
          if (world.dataset.outcome !== 'pending')
            resolve({ frames: seen.size, misses });
          else requestAnimationFrame(sample);
        }
        sample();
      }),
  );
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  expect(await observation).toEqual({ frames: 12, misses: [] });
});
test('nested repeat buttons fit the phone and have spaced touch targets', async ({
  page,
}) => {
  await openWorkshop(page, 'blocks');
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  for (let i = 0; i < 2; i++)
    await page.getByRole('button', { name: 'Add repeat' }).click();
  const [a, b] = await page
    .locator('.repeat-body .stepper button')
    .evaluateAll((nodes) =>
      nodes.map(
        (n) =>
          n.getBoundingClientRect().toJSON() as {
            x: number;
            right: number;
            width: number;
            height: number;
          },
      ),
    );
  expect(a!.width).toBeGreaterThanOrEqual(48);
  expect(b!.width).toBeGreaterThanOrEqual(48);
  expect(Math.min(a!.height, b!.height)).toBeGreaterThanOrEqual(48);
  expect(b!.x - a!.right).toBeGreaterThanOrEqual(8);
  expect(
    await page
      .locator('.program-scroll')
      .evaluate((n) => n.scrollWidth <= n.clientWidth),
  ).toBe(true);
});

test('edge drag scrolls a long program and reaches the pinned trash', async ({
  page,
}) => {
  await longProgram(page);
  const area = page.locator('.program-scroll'),
    handle = page.getByRole('button', { name: 'Drag turn left' }).first();
  await handle.scrollIntoViewIfNeeded();
  const start = await handle.boundingBox(),
    box = await area.boundingBox();
  await page.mouse.move(start!.x + 12, start!.y + 12);
  await page.mouse.down();
  const initial = await area.evaluate((e) => e.scrollTop);
  await page.mouse.move(box!.x + 50, box!.y + box!.height - 2, { steps: 5 });
  await expect
    .poll(() => area.evaluate((e) => e.scrollTop))
    .toBeGreaterThan(initial + 80);
  const trash = await page.locator('.transport [data-trash]').boundingBox();
  await page.mouse.move(trash!.x + 25, trash!.y + 25);
  await page.mouse.up();
  await expect(page.locator('[data-row]')).toHaveCount(11);
});

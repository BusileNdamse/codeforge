import { env } from 'node:process';
import { join } from 'node:path';
import { expect, type Page, type Locator } from '@playwright/test';

export async function checkWinControls(win: Locator) {
  const title = await win.locator('#win-title').boundingBox();
  expect(title).toBeTruthy();
  const controls = win.locator('.party-toolbar button');
  await expect(controls.first()).toBeVisible();
  for (const control of await controls.all()) {
    await expect(control).toBeInViewport({ ratio: 1 });
    const box = (await control.boundingBox())!;
    expect(box.y + box.height, await control.innerText()).toBeLessThanOrEqual(
      title!.y,
    );
  }
}

export async function checkWinBudget(win: Locator) {
  await checkWinControls(win);
  const words = await win.evaluate((root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const words: string[] = [];
    while (walker.nextNode()) {
      const node = walker.currentNode,
        el = node.parentElement;
      if (
        !el ||
        el.closest('button,.prize-chips,.sr-only,[aria-hidden=true]') ||
        !el.getClientRects().length ||
        getComputedStyle(el).visibility === 'hidden'
      )
        continue;
      words.push(
        ...(node.textContent?.match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu) ?? []),
      );
    }
    return words;
  });
  expect(words.length, words.join(' ')).toBeLessThanOrEqual(12);
  expect(
    (
      (await win.locator('.bolt-cheer').innerText()).match(/[\p{L}\p{N}]+/gu) ??
      []
    ).length,
  ).toBeLessThanOrEqual(8);
  for (const action of await win.locator('.party-actions button').all())
    await expect(action).toBeInViewport({ ratio: 1 });
  expect(
    await win.evaluate((el) => el.scrollHeight - el.clientHeight),
  ).toBeLessThanOrEqual(1);
}

export async function measureWinBolt(page: Page) {
  // Measure the opaque character pixels in the actual composited pose,
  // excluding its transparent sprite padding and the board behind it.
  await page.addInitScript(() => {
    // eslint-disable-next-line @typescript-eslint/unbound-method -- Forward native canvas calls with their original receiver.
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (
      ...args:
        | [CanvasImageSource, number, number]
        | [CanvasImageSource, number, number, number, number]
        | Parameters<typeof draw>
    ) {
      Reflect.apply(draw, this, args);
      if (args.length !== 5) return;
      const [sprite, x, y, w, h] = args,
        surface = this.canvas;
      if (
        !surface.classList.contains('win-room') ||
        surface.dataset.boltHeight ||
        !(sprite instanceof HTMLCanvasElement) ||
        !this.getTransform().e
      )
        return;
      const data = sprite
        .getContext('2d')!
        .getImageData(0, 0, sprite.width, sprite.height).data;
      const m = this.getTransform();
      let top = Infinity,
        bottom = -Infinity;
      for (let j = 0; j < sprite.height; j++)
        for (let i = 0; i < sprite.width; i++) {
          if (data[(j * sprite.width + i) * 4 + 3]! < 128) continue;
          const sy =
            m.b * (x + (i * w) / sprite.width) +
            m.d * (y + (j * h) / sprite.height) +
            m.f;
          top = Math.min(top, sy);
          bottom = Math.max(bottom, sy);
        }
      surface.dataset.boltHeight = String(
        Math.round(Math.min(surface.height, bottom) - Math.max(0, top)),
      );
    };
  });
}

export async function checkBoltHeight(canvas: Locator) {
  const height = async () =>
    Number(await canvas.getAttribute('data-bolt-height'));
  await expect.poll(height).toBeGreaterThanOrEqual(140);
  return height();
}

export async function captureCompactBoss(page: Page, id: string) {
  if (!env.CODEFORGE_BOSS_EVIDENCE) return;
  const canvas = page.locator('.win-room');
  await expect(canvas).toHaveAttribute('data-bolt-height', /[1-9]/);
  const font = await page
    .locator('#win-title')
    .evaluate((title) =>
      getComputedStyle(title).fontFamily.includes('DejaVu Sans Mono')
        ? 'wide'
        : 'default',
    );
  console.log(
    'COMPACT_BOSS',
    id,
    font,
    await canvas.getAttribute('data-bolt-height'),
  );
  if (id === 'lab-boss')
    await page.screenshot({
      path: join(env.CODEFORGE_BOSS_EVIDENCE, id + '-' + font + '.png'),
    });
}

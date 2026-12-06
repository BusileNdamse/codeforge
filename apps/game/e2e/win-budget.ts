import { expect, type Locator } from '@playwright/test';

export async function checkWinBudget(win: Locator) {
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

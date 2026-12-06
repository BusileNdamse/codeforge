import { expect, test, type Page } from '@playwright/test';
import { splitWords } from './control-labels';

export function visibleWords(
  page: Page,
  nicknames: string[] = [],
  omitItemNames = false,
  proseOnly = false,
) {
  return page.evaluate(
    ({ names, omitItemNames, proseOnly }) => {
      const words: string[] = [];
      const shortLabels = new WeakMap<HTMLElement, boolean>();
      function isShortLabel(control: HTMLElement) {
        const cached = shortLabels.get(control);
        if (cached !== undefined) return cached;
        const text = document.createTreeWalker(control, NodeFilter.SHOW_TEXT);
        const parts: string[] = [];
        while (text.nextNode()) {
          const el = text.currentNode.parentElement;
          if (
            el &&
            !el.closest('svg,.sr-only,[hidden],[aria-hidden=true]') &&
            el.getClientRects().length
          )
            parts.push(text.currentNode.textContent ?? '');
        }
        const short =
          (parts.join(' ').match(/[\p{L}]+(?:[’'-][\p{L}]+)*/gu)?.length ??
            0) <= 2;
        shortLabels.set(control, short);
        return short;
      }
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
      );
      while (walker.nextNode()) {
        const node = walker.currentNode,
          el = node.parentElement;
        if (
          !el ||
          (omitItemNames && el.closest('[data-item-name]')) ||
          el.closest('script,style,.sr-only,[hidden],option') ||
          !el.getClientRects().length ||
          getComputedStyle(el).visibility === 'hidden'
        )
          continue;
        if (proseOnly) {
          const control = el.closest<HTMLElement>(
            'button,summary,label,legend,a[href]',
          );
          if (
            el.closest(
              '.picture-label,.module-shelf,.setting-switch,.pref-tiles legend,.size-sample,.wallet-chip',
            ) ||
            (control && isShortLabel(control))
          )
            continue;
        }
        let closed = el.closest('details:not([open])');
        let concealed = false;
        while (closed) {
          if (!closed.querySelector(':scope > summary')?.contains(el)) {
            concealed = true;
            break;
          }
          closed = closed.parentElement?.closest('details:not([open])') ?? null;
        }
        if (concealed) continue;
        const txt = node.textContent ?? '';

        for (const match of txt.matchAll(/[\p{L}]+(?:[’'-][\p{L}]+)*/gu)) {
          if (
            names.some((name) => {
              const start = txt.indexOf(name);
              return (
                start >= 0 &&
                match.index >= start &&
                match.index < start + name.length
              );
            })
          )
            continue;
          const range = document.createRange();
          range.setStart(node, match.index);
          range.setEnd(node, match.index + match[0].length);
          const rect = range.getBoundingClientRect();
          if (
            rect.width > 0 &&
            rect.height > 0 &&
            rect.bottom > 0 &&
            rect.top < innerHeight &&
            rect.left < innerWidth &&
            rect.right > 0
          )
            words.push(match[0]);
        }
      }
      for (const select of proseOnly
        ? []
        : document.querySelectorAll('select')) {
        const rect = select.getBoundingClientRect();
        if (
          !rect.width ||
          !rect.height ||
          rect.bottom <= 0 ||
          rect.top >= innerHeight ||
          getComputedStyle(select).opacity === '0'
        )
          continue;
        words.push(
          ...(select.selectedOptions[0]?.textContent?.match(
            /[\p{L}]+(?:[’'-][\p{L}]+)*/gu,
          ) ?? []),
        );
      }
      return words;
    },
    { names: nicknames, omitItemNames, proseOnly },
  );
}

export async function checkMenuWordMatrix(page: Page, screen: string) {
  await test.step(screen, async () => {
    const viewport = page.viewportSize()!;
    const previous = await page.locator('html').getAttribute('data-text-size');
    for (const size of ['normal', 'extra']) {
      await page.evaluate((s) => {
        document.documentElement.dataset.textSize = s;
      }, size);
      for (const [width, height] of [
        [360, 640],
        [390, 844],
        [1280, 800],
      ] as const) {
        await page.setViewportSize({ width, height });
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        expect
          .soft(
            await splitWords(page, 'screen'),
            screen + ' at ' + width + '×' + height + ' ' + size,
          )
          .toEqual([]);
      }
    }
    await page.evaluate((s) => {
      if (s === null) delete document.documentElement.dataset.textSize;
      else document.documentElement.dataset.textSize = s;
    }, previous);
    await page.setViewportSize(viewport);
  });
}

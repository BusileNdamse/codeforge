import type { Page } from '@playwright/test';
export function visibleWords(
  page: Page,
  nicknames: string[] = [],
  omitItemNames = false,
) {
  return page.evaluate(
    ({ names, omitItemNames }) => {
      const words: string[] = [];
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
      for (const select of document.querySelectorAll('select')) {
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
    { names: nicknames, omitItemNames },
  );
}

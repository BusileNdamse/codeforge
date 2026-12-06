import type { Page } from '@playwright/test';
export function visibleWords(page: Page, nicknames: string[] = []) {
  return page.evaluate((names) => {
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
        el.closest('script,style,.sr-only,[hidden],option:not(:checked)') ||
        !el.getClientRects().length ||
        getComputedStyle(el).visibility === 'hidden'
      )
        continue;
      const details = el.closest('details:not([open])');
      if (details && !el.closest('summary')) continue;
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
    return words;
  }, nicknames);
}

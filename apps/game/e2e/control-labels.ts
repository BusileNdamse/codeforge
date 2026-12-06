import { expect, type Page } from '@playwright/test';

/** Only painted text counts. Accessible names, tooltips and SVG artwork cannot explain a button to a sighted child. */
export function missingControlLabels(page: Page) {
  return page
    .locator(
      'button:visible,summary:visible,[role="button"]:visible,[role="switch"]:visible',
    )
    .evaluateAll((controls) =>
      controls.flatMap((control) => {
        if (control.closest('[inert]')) return [];
        const universal =
          '[data-play-screen] .block-name,[data-play-screen] .stepper button,[data-play-screen] .append-slot,[data-icon-action="close"],[data-icon-action="play"]';
        if (control.matches(universal) || control.querySelector(universal))
          return [];
        function painted(el: Element) {
          for (
            let current: Element | null = el;
            current;
            current = current.parentElement
          ) {
            const css = getComputedStyle(current);
            if (
              css.opacity === '0' ||
              css.visibility === 'hidden' ||
              css.display === 'none'
            )
              return false;
            if (current === control) break;
          }
          return true;
        }
        const walker = document.createTreeWalker(control, NodeFilter.SHOW_TEXT);
        const box = control.getBoundingClientRect();
        while (walker.nextNode()) {
          const node = walker.currentNode,
            el = node.parentElement;
          if (
            !el ||
            !/[\p{L}\p{N}]/u.test(node.textContent ?? '') ||
            el.closest('svg,.sr-only,[hidden]') ||
            !painted(el)
          )
            continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          if (
            getComputedStyle(el).visibility === 'visible' &&
            Array.from(range.getClientRects()).some(
              (r) =>
                r.width > 1 &&
                r.height > 1 &&
                r.bottom > box.top &&
                r.top < box.bottom &&
                r.right > box.left &&
                r.left < box.right,
            )
          )
            return [];
        }
        return [
          control.getAttribute('aria-label') || control.outerHTML.slice(0, 140),
        ];
      }),
    );
}
export async function checkControlLabels(page: Page) {
  expect(
    await missingControlLabels(page),
    'Every visible action needs a readable caption',
  ).toEqual([]);
}

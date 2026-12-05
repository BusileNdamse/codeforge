import type { Page } from '@playwright/test';
export type Pair = { label: string; before: string; after: string };
export async function board(page: Page) {
  return page
    .locator('.world-view canvas')
    .evaluate((el) => (el as HTMLCanvasElement).toDataURL());
}
export async function contactSheet(
  page: Page,
  pairs: Pair[],
  phone: boolean,
  region = 'Awakening Lab',
) {
  await page.evaluate(
    async ({ pairs, phone, region }) => {
      const sheet = document.createElement('main');
      document.body.replaceChildren(sheet);
      sheet.style.cssText =
        'width:100vw;height:100vh;box-sizing:border-box;background:#172e39;color:#fff1d3;display:grid;grid-template-rows:auto repeat(13,minmax(0,1fr));gap:2px;padding:6px';
      const head = document.createElement('strong');
      head.textContent = region + '   ·   Before / Repaired';
      sheet.append(head);
      for (const [i, p] of pairs.entries()) {
        const row = document.createElement('div');
        row.style.cssText =
          'display:grid;grid-template-columns:' +
          (phone ? '78px' : '200px') +
          ' 1fr 1fr;min-height:0;align-items:center;background:#243e47;border-radius:4px;padding:1px 5px;gap:4px';
        const label = document.createElement('span');
        label.textContent = i + 1 + ' · ' + p.label;
        label.style.fontSize = phone ? '12px' : '16px';
        row.append(label);
        sheet.append(row);
        for (const src of [p.before, p.after]) {
          const img = new Image();
          img.src = src;
          img.style.cssText =
            'width:100%;height:100%;object-fit:contain;min-height:0';
          row.append(img);
          await img.decode();
        }
      }
    },
    { pairs, phone, region },
  );
}

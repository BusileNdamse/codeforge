import { test, expect } from '@playwright/test';
import { awakeningLab } from '@codeforge/content';
import { loopCanyon } from '@codeforge/content/loop-canyon';
import { seedCanyon, canyonStop, buildLoop, island } from './canyon-support';
import { button, brief, start, build } from './region-support';
test.use({ viewport: { width: 390, height: 844 } });
test('every editable reference shows unwrapped Python beneath each block and both bosses fit five rows', async ({
  page,
}) => {
  test.setTimeout(180000);
  await seedCanyon(page, 13);
  for (const [region, levels] of [awakeningLab, loopCanyon].entries()) {
    if (region) {
      await island(page);
      await button(page, 'Skip journey').click();
    }
    for (const [i, l] of levels.entries()) {
      if (l.ui.mode === 'instant') continue;
      if (region) {
        await canyonStop(page, i);
        if (l.starterSource) await button(page, 'Skip Glitch').click();
      } else {
        await brief(page, i);
        await start(page);
      }
      if (l.starterSource) await button(page, 'Clear').click();
      if (region) await buildLoop(page, l.referenceSolution);
      else await build(page, l.referenceSolution);
      const toggle = button(page, 'Code');
      if ((await toggle.getAttribute('aria-pressed')) !== 'true')
        await toggle.click();
      const lines = page.locator('.python-line code');
      await expect(lines).toHaveText(
        l.referenceSolution.split('\n').map((s) => s.trim()),
        { useInnerText: false },
      );
      expect(
        await lines.evaluateAll((nodes) =>
          nodes.every((n) => {
            const range = document.createRange();
            range.selectNodeContents(n);
            const label = n
                .closest('.block-row')!
                .querySelector('.block-name')!
                .getBoundingClientRect(),
              rect = range.getBoundingClientRect();
            return (
              range.getClientRects().length === 1 &&
              rect.top >= label.bottom - 1 &&
              rect.right <= innerWidth
            );
          }),
        ),
        l.id,
      ).toBe(true);
      if (l.boss) {
        await toggle.click();
        await expect(toggle).toHaveAttribute('aria-pressed', 'false');
        await page.locator('.block-tree').evaluate((tree) => {
          const area = tree.closest('.program-scroll')!;
          area.scrollTop +=
            tree.getBoundingClientRect().top - area.getBoundingClientRect().top;
        });
        const visible = await page.evaluate(() => {
          const clip = document
            .querySelector('.program-scroll')!
            .getBoundingClientRect();
          return Array.from(document.querySelectorAll('[data-row]')).filter(
            (n) => {
              const r = n.getBoundingClientRect();
              return r.top >= clip.top - 1 && r.bottom <= clip.bottom + 1;
            },
          ).length;
        });
        expect(visible, l.id).toBeGreaterThanOrEqual(5);
        await expect(page.locator('.world-view canvas')).toBeInViewport({
          ratio: 1,
        });
        await expect(button(page, 'GO')).toBeInViewport({ ratio: 1 });
        const rects = await Promise.all(
          ['Predict', 'GO', 'Step', 'More'].map((s) =>
            button(page, s).boundingBox(),
          ),
        );
        expect(new Set(rects.map((r) => Math.round(r!.y))).size).toBe(1);
        expect(rects[1]!.width).toBeGreaterThan(rects[0]!.width);
        await button(page, 'More').click();
        await expect(button(page, 'Reset')).toBeVisible();
        if (region)
          await expect(page.getByLabel('Playback speed')).toBeVisible();
      }
      await button(page, 'Map').click();
    }
  }
});

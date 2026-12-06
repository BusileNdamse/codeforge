import { clearPlan } from './region-support';
import { test, expect } from '@playwright/test';
import { awakeningLab } from '@codeforge/content';
import { loopCanyon } from '@codeforge/content/loop-canyon';
import { seedCanyon, canyonStop, buildLoop, island } from './canyon-support';
import { button, brief, start, build, showPython } from './region-support';
test.use({ viewport: { width: 390, height: 844 } });
test('every editable reference opens aligned Python and both boss plans keep the board and GO in view', async ({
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
      if (l.starterSource) await clearPlan(page);
      if (region) await buildLoop(page, l.referenceSolution);
      else await build(page, l.referenceSolution);
      if (!(await page.locator('.mission-python').isVisible()))
        await showPython(page);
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
            const rect = range.getBoundingClientRect();
            return (
              range.getClientRects().length === 1 &&
              rect.left >=
                n.parentElement!.querySelector('small')!.getBoundingClientRect()
                  .right &&
              rect.right <= innerWidth
            );
          }),
        ),
        l.id,
      ).toBe(true);
      await button(page, 'Close').click();
      await expect(page.locator('.mission-python')).toHaveCount(0);
      if (l.boss) {
        await page.locator('.plan-lane').evaluate((tree) => {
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
        const go = await button(page, 'GO').boundingBox();
        expect(go!.height).toBeGreaterThanOrEqual(64);
        for (const control of ['Undo', 'Step', 'Playback speed']) {
          const rect = await (
            control === 'Playback speed'
              ? page.getByRole('button', { name: /Playback speed/ })
              : button(page, control)
          ).boundingBox();
          expect(rect!.width).toBeGreaterThanOrEqual(48);
          expect(rect!.y).toBeLessThan(go!.y + go!.height);
        }
      }
      await button(page, 'Map').click();
    }
  }
});

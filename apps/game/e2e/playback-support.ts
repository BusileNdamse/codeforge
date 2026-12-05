import AxeBuilder from '@axe-core/playwright';
import { test, expect, type Locator, type Page } from '@playwright/test';

// Install the clock before navigation. Pause before the action that starts a scene.
export async function holdClock(page: Page) {
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
}

// Run a paused scene in small increments until its next visible cue.
export async function advanceTo(page: Page, cue: Locator, limit = 20000) {
  for (
    let elapsed = 0;
    elapsed < limit && !(await cue.isVisible());
    elapsed += 100
  )
    await page.clock.runFor(100);
  await expect(cue).toBeVisible();
}

export async function visibleFrame(
  page: Page,
  selector: string,
  timeout = 18000,
) {
  await page.waitForFunction(
    (s) => {
      const el = document.querySelector(s);
      return (
        !!el &&
        el.getBoundingClientRect().height > 0 &&
        getComputedStyle(el).visibility !== 'hidden'
      );
    },
    selector,
    { polling: 'raf', timeout },
  );
}

// axe schedules work on browser timers. Give it frames while keeping the scene under test.
export async function auditHeldScene(
  page: Page,
  cue: Locator,
  rules?: string[],
) {
  let finished = false;
  const axe = new AxeBuilder({ page });
  if (rules) axe.withRules(rules);
  const scan = axe.analyze().finally(() => {
    finished = true;
  });
  const [result] = await Promise.all([
    scan,
    (async () => {
      while (!finished) {
        try {
          await page.clock.runFor(16);
        } catch (error) {
          // Playwright advances the entire context. axe closes its temporary
          // results page as the scan finishes, sometimes during this last tick.
          if (
            page.isClosed() ||
            !(error instanceof Error) ||
            !error.message.includes(
              'Target page, context or browser has been closed',
            )
          )
            throw error;
          break;
        }
        await new Promise<void>((resolve) => setTimeout(resolve, 25));
      }
    })(),
  ]);
  await expect(cue).toBeVisible();
  expect(result.violations).toEqual([]);
}

export async function contrastPhases(page: Page, screen: string, held = false) {
  const cue = page.locator(screen);
  await expect(cue).toBeVisible();
  for (const fraction of [0, 0.25, 0.5, 0.75]) {
    await test.step(screen + ' at ' + fraction * 100 + '%', async () => {
      const count = await page.evaluate((phase) => {
        const animations = document.getAnimations();
        for (const animation of animations) {
          const timing = animation.effect!.getTiming();
          animation.pause();
          animation.currentTime =
            (timing.delay ?? 0) + Number(timing.duration) * phase;
        }
        // The railway ending moves its train with SVG animateMotion.
        const motions =
          document.querySelectorAll<SVGAnimationElement>('animateMotion');
        for (const motion of motions) {
          const svg = motion.ownerSVGElement!;
          svg.pauseAnimations();
          svg.setCurrentTime(
            motion.getStartTime() + motion.getSimpleDuration() * phase,
          );
        }
        return animations.length + motions.length;
      }, fraction);
      expect(count).toBeGreaterThan(0);
      if (held) await auditHeldScene(page, cue, ['color-contrast']);
      else
        expect(
          (
            await new AxeBuilder({ page })
              .withRules(['color-contrast'])
              .analyze()
          ).violations,
        ).toEqual([]);
      await expect(cue).toBeVisible();
    });
  }
}

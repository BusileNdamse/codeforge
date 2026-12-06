import { test, expect } from '@playwright/test';
import { button } from './region-support';
test.use({
  hasTouch: true,
  isMobile: true,
  launchOptions: { args: ['--autoplay-policy=user-gesture-required'] },
});
for (const enforceRelease of [false, true])
  test(
    'a finger tap renders block audio with ' +
      (enforceRelease
        ? 'pending pre-activation resume'
        : 'native strict autoplay'),
    async ({ page }) => {
      await page.addInitScript((strict) => {
        // Desktop Chromium may allow autoplay on loopback. Model Android's pending
        // pre-activation resume, but measure the real AudioContext and rendered PCM.
        if (strict) {
          let released = false;
          for (const event of ['pointerup', 'touchend', 'click'])
            document.addEventListener(
              event,
              () => {
                released = true;
              },
              true,
            );
          const Native = window.AudioContext;
          window.AudioContext = class extends Native {
            private unlocked = false;
            constructor() {
              super();
              void this.suspend();
            }
            override get state() {
              return this.unlocked ? super.state : ('suspended' as const);
            }
            override resume() {
              if (!released) return new Promise<void>(() => {});
              this.unlocked = true;
              return super.resume();
            }
          };
        }
        // eslint-disable-next-line @typescript-eslint/unbound-method -- Observe the real output using the original context receiver below.
        const original = AudioContext.prototype.createWaveShaper;
        AudioContext.prototype.createWaveShaper = function () {
          const output = original.call(this),
            meter = this.createAnalyser();
          output.connect(meter);
          const samples = new Float32Array(meter.fftSize);
          let peak = 0;
          document.addEventListener(
            'touchstart',
            () => {
              peak = 0;
            },
            { capture: true },
          );
          setInterval(() => {
            meter.getFloatTimeDomainData(samples);
            for (const v of samples) peak = Math.max(peak, Math.abs(v));
            document.documentElement.dataset.soundPeak = String(peak);
            document.documentElement.dataset.soundState = this.state;
          }, 10);
          return output;
        };
      }, enforceRelease);
      await page.goto('http://127.0.0.1:5179/');
      await button(page, 'Play').tap();
      await expect(page.locator('html')).toHaveAttribute(
        'data-sound-state',
        'running',
        { timeout: 2500 },
      );
      for (const name of [
        'New player',
        'Bright Fox',
        'Create player',
        'Skip',
        'Forge Lab',
        'Play 1',
        "Let's go!",
      ])
        await button(page, name).tap();
      await page.locator('[data-skip-demo]').tap();
      await button(page, 'wave').tap();
      await expect
        .poll(async () =>
          Number(await page.locator('html').getAttribute('data-sound-peak')),
        )
        .toBeGreaterThan(0.005);
    },
  );

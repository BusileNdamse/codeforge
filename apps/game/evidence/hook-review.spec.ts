import { holdClock } from '../e2e/playback-support';
import { mapAction } from '../e2e/region-support';
import { discoveriesBeforeReward } from '../e2e/region-support';
import { test, expect } from '@playwright/test';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { button, build } from '../e2e/region-support';
import { firstOpening, nextScene, greetings } from '../e2e/hook-support';
import { awakeningLab, moods } from '@codeforge/content';
const dir = resolve('../../evidence/step-08a');
for (const [device, width, height] of [
  ['phone', 390, 844],
  ['desktop', 1280, 800],
] as const) {
  test(
    device + ' opening, teaching, celebration, settings and character sheet',
    async ({ browser, baseURL }) => {
      await mkdir(dir, { recursive: true });
      const temp = await mkdtemp(join(tmpdir(), 'codeforge-story-')),
        size = { width, height };
      const context = await browser.newContext({
        baseURL: baseURL!,
        viewport: size,
        ...(device === 'phone' ? { recordVideo: { dir: temp, size } } : {}),
      });
      const page = await context.newPage();
      const shot = async (name: string) => {
        await page.screenshot({
          path: join(dir, device + '-' + name + '.png'),
        });
      };
      try {
        await page.clock.install();
        await firstOpening(page);
        await holdClock(page);
        for (const [i, name] of [
          'island',
          'sleeping-lab',
          'wake-bolt',
          'hello-bolt',
        ].entries()) {
          await expect(page.locator('.opening')).toHaveAttribute(
            'data-scene',
            String(i + 1),
          );
          await page.clock.runFor(1200);
          await expect(page.locator('.narration h1 [aria-hidden]')).toHaveText(
            await page.locator('.narration .sr-only').innerText(),
          );
          await shot(name);
          if (i < 3) await nextScene(page, i, true);
        }
        await greetings(page);
        await page.clock.resume();
        const yesTime = Date.now();
        await button(page, 'Yes!').click();
        await expect(button(page, 'wave')).toBeEnabled();
        await shot('first-wave');
        await button(page, 'wave').click();
        await discoveriesBeforeReward(page);
        await expect(page.getByRole('dialog')).toBeVisible();
        console.log(
          device,
          'normal motion Yes to success including first-wave screenshot:',
          Date.now() - yesTime,
          'ms',
        );
        await shot('celebration');
        await button(page, 'Next').click();
        await button(page, 'move').click();
        await expect(page.getByText('One!', { exact: true })).toBeVisible();
        await shot('counting');
        await button(page, 'move').click();
        await button(page, 'Next').click();
        await button(page, 'Add move').click();
        await expect(
          page.getByText("Press GO and I'll do them all, in order!"),
        ).toBeVisible();
        await shot('plan-reveal');
        await build(
          page,
          awakeningLab[2]!.referenceSolution.split('\n').slice(1).join('\n'),
        );
        await button(page, 'GO').click();
        await discoveriesBeforeReward(page);
        await expect(page.getByRole('dialog')).toBeVisible();
        await expect(page.locator('.reward-summary output')).toHaveText(
          '+25 credits',
        );
        // Leave the finished third award on screen for one reading beat in the video.
        if (device === 'phone') await page.waitForTimeout(1500);
        // End the recorded journey at the third success. Continue screenshots on a new page in the same storage context.
        const video = page.video();
        await page.close();
        if (video) await video.saveAs(join(dir, 'first-five-minutes.webm'));
        const later = await context.newPage();
        await later.goto('./');
        await button(later, 'Play').click();
        await later.locator('[data-level="lab-04"] button').click();
        await button(later, 'Add turn right').focus();
        await expect(
          later.locator('[data-turn-preview=turn_right]'),
        ).toBeVisible();
        await later.screenshot({
          path: join(dir, device + '-turn-preview.png'),
        });
        await build(later, 'move()\nmove()\nmove()');
        await button(later, 'GO').click();
        await expect(
          later.locator('.bolt-speech[data-mood=dizzy]'),
        ).toContainText('facing');
        await later.screenshot({
          path: join(dir, device + '-wall-reaction.png'),
        });
        await button(later, 'Map').click();
        await mapAction(later, 'Settings');
        await expect(
          later.getByRole('heading', { name: 'Settings' }),
        ).toBeVisible();
        await later.screenshot({ path: join(dir, device + '-settings.png') });
        await later.goto('http://127.0.0.1:5179/');
        await later.evaluate(
          async ({ moods, phone }) => {
            const path = '/src/world/Face.ts',
              worldPath = '/src/world/bolt.ts';
            const { drawFace } = (await import(
              /* @vite-ignore */ path
            )) as typeof import('../src/world/Face');
            const { drawBolt, canvasPalette } = (await import(
              /* @vite-ignore */ worldPath
            )) as typeof import('../src/world/bolt');
            const sheet = document.createElement('main');
            document.body.replaceChildren(sheet);
            sheet.style.cssText =
              'min-height:100vh;background:#16323e;color:#fff0cd;padding:20px;display:grid;align-content:center;gap:12px;grid-template-columns:repeat(' +
              (phone ? 2 : 4) +
              ',1fr)';
            const h = document.createElement('h1');
            h.textContent = 'Bolt’s expressions';
            h.style.cssText = 'font-size:30px;grid-column:1/-1';
            sheet.append(h);
            for (const mood of moods) {
              const card = document.createElement('section');
              card.style.cssText =
                'border-radius:14px;background:#fff1d6;color:#183b42;text-align:center;padding:8px';
              sheet.append(card);
              const face = document.createElement('canvas'),
                sprite = document.createElement('canvas');
              for (const c of [face, sprite]) {
                c.width = c.height = 160;
                c.style.width =
                  c === face
                    ? phone
                      ? '80px'
                      : '116px'
                    : phone
                      ? '48px'
                      : '72px';
                card.append(c);
              }
              drawFace(face, mood, false);
              const c = sprite.getContext('2d')!;
              c.translate(80, 80);
              c.scale(150, 150);
              drawBolt(
                c,
                canvasPalette(sprite),
                false,
                0,
                false,
                undefined,
                mood,
              );
              const caption = document.createElement('strong');
              caption.style.display = 'block';
              caption.textContent = mood;
              card.append(caption);
            }
          },
          { moods, phone: device === 'phone' },
        );
        await later.screenshot({ path: join(dir, device + '-moods.png') });
      } finally {
        await context.close();
        await rm(temp, { recursive: true, force: true });
      }
    },
  );
}

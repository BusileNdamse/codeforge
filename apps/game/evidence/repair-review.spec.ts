import { test, expect, type Page } from '@playwright/test';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { Buffer } from 'node:buffer';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { awakeningLab, lessons, moods } from '@codeforge/content';
import {
  button,
  openMap,
  brief,
  start,
  executeSolution,
} from '../e2e/region-support';
import { firstOpening, nextScene } from '../e2e/hook-support';
test.describe.configure({ mode: 'parallel' });
const run = promisify(execFile),
  dir = resolve('../../docs/screenshots/step-08b');
const sizeOf = {
  phone: { width: 390, height: 844 },
  desktop: { width: 1280, height: 800 },
};
type Pair = { label: string; before: string; after: string };
async function board(page: Page) {
  return page
    .locator('.world-view canvas')
    .evaluate((el) => (el as HTMLCanvasElement).toDataURL());
}
async function characterSheet(
  page: Page,
  kind: 'moods' | 'views',
  phone: boolean,
) {
  // Serve a plain HTML sheet on the same origin as the production character painter.
  const sheetUrl = 'http://127.0.0.1:5179/review-' + kind + '.html';
  await page.route(sheetUrl, (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><style>*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif;--focus:#0b6471}h1{margin:0}</style><body></body>',
    }),
  );
  await page.goto(sheetUrl);
  await page.evaluate(
    async ({ kind, phone, moods }) => {
      const dest = '/src/world/character.ts',
        pal = '/src/world/bolt.ts';
      const { drawCharacter } = (await import(
        /* @vite-ignore */ dest
      )) as typeof import('../src/world/character');
      const { canvasPalette } = (await import(
        /* @vite-ignore */ pal
      )) as typeof import('../src/world/bolt');
      const root = document.createElement('main');
      document.body.replaceChildren(root);
      root.style.cssText =
        'min-height:100vh;padding:18px;background:#19323f;color:#fff1d3;display:grid;align-content:center;gap:10px;grid-template-columns:repeat(' +
        (phone ? 2 : 4) +
        ',1fr)';
      const title = document.createElement('h1');
      title.textContent =
        kind === 'moods' ? 'Bolt’s expressions' : 'Bolt in the workshop';
      title.style.cssText = 'grid-column:1/-1;font-size:30px';
      root.append(title);
      const directions = ['S', 'N', 'E', 'W'] as const;
      for (const [i, label] of (kind === 'moods'
        ? moods
        : ['Front · South', 'Back · North', 'Right · East', 'Left · West']
      ).entries()) {
        const card = document.createElement('section');
        card.style.cssText =
          'border-radius:14px;background:#fff1d6;color:#183942;text-align:center;padding:8px';
        root.append(card);
        for (const portrait of kind === 'moods' ? [true, false] : [false]) {
          const size = portrait
            ? phone
              ? 76
              : 110
            : kind === 'views'
              ? phone
                ? 108
                : 160
              : phone
                ? 48
                : 66;
          const cv = document.createElement('canvas');
          cv.width = cv.height = size * 2;
          cv.style.width = size + 'px';
          card.append(cv);
          const c = cv.getContext('2d')!;
          c.translate(size, size);
          c.scale(size * 2, size * 2);
          drawCharacter(
            c,
            canvasPalette(cv),
            kind === 'moods' ? moods[i]! : 'curious',
            false,
            {
              body: '#24978a',
              gyro: true,
              motor: true,
              eye: true,
              eyes: undefined,
              topper: undefined,
              trail: undefined,
            },
            portrait ? 'S' : kind === 'moods' ? 'E' : directions[i]!,
          );
        }
        const text = document.createElement('strong');
        text.textContent = label;
        text.style.display = 'block';
        card.append(text);
      }
    },
    { kind, phone, moods },
  );
}
for (const device of ['phone', 'desktop'] as const) {
  test(
    device + ' captures all thirteen unrepaired and working rooms',
    async ({ page }) => {
      test.setTimeout(210000);
      await mkdir(dir, { recursive: true });
      await page.setViewportSize(sizeOf[device]);
      await openMap(page);
      await button(page, 'Settings').click();
      await page.screenshot({ path: join(dir, device + '-settings.png') });
      await button(page, 'Back to map').click();
      const shot = (name: string) =>
        page.screenshot({ path: join(dir, device + '-' + name + '.png') });
      const pairs: Pair[] = [];
      for (const [i, level] of awakeningLab.entries()) {
        await brief(page, i);
        await start(page);
        const world = page.locator('.world-view');
        await expect(world).toHaveAttribute('data-light', 'dim');
        const before = await board(page);
        await shot(level.id + '-before');
        await executeSolution(page, i);
        await expect(world).toHaveAttribute('data-repair', 'animating', {
          timeout: 12000,
        });
        await expect(page.getByRole('dialog')).toBeVisible();
        if (!i) {
          await expect(page.locator('.reward-summary output')).toHaveText(
            '+25 credits',
          );
          await shot('success');
        }
        await button(page, 'Try for more stars').click();
        await expect(world).toHaveAttribute('data-light', 'lit');
        await shot(level.id + '-after');
        pairs.push({
          label: lessons[i]!.system,
          before,
          after: await board(page),
        });
        await button(page, 'Map').click();
      }
      await page.evaluate(
        async ({ pairs, phone }) => {
          const sheet = document.createElement('main');
          document.body.replaceChildren(sheet);
          sheet.style.cssText =
            'width:100vw;height:100vh;box-sizing:border-box;background:#172e39;color:#fff1d3;display:grid;grid-template-rows:auto repeat(13,minmax(0,1fr));gap:2px;padding:6px';
          const head = document.createElement('strong');
          head.textContent = 'Awakening Lab   ·   Before / Repaired';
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
        { pairs, phone: device === 'phone' },
      );
      await shot('contact-sheet');
      for (const kind of ['views', 'moods'] as const) {
        await characterSheet(page, kind, device === 'phone');
        await shot(kind);
      }
    },
  );
}

interface AudioCapture {
  start: number;
  finish: () => Promise<string>;
}
declare global {
  interface Window {
    repairAudio?: AudioCapture;
  }
}
test('record the first four missions, pump, bridge and generator with game audio', async ({
  browser,
  baseURL,
}) => {
  test.setTimeout(220000);
  await mkdir(dir, { recursive: true });
  const temp = await mkdtemp(join(tmpdir(), 'forge-repairs-')),
    size = sizeOf.phone;
  const ctx = await browser.newContext({
    baseURL: baseURL!,
    viewport: size,
    recordVideo: { dir: temp, size },
  });
  try {
    await ctx.addInitScript(() => {
      // Tap the real master bus for the review soundtrack without modifying game code.
      // eslint-disable-next-line @typescript-eslint/unbound-method -- The recorder delegates to the native method using its original AudioContext receiver.
      const original = AudioContext.prototype.createDynamicsCompressor;
      AudioContext.prototype.createDynamicsCompressor = function () {
        const compressor = original.call(this);
        if (!window.repairAudio) {
          const destination = this.createMediaStreamDestination();
          compressor.connect(destination);
          const recorder = new MediaRecorder(destination.stream, {
              mimeType: 'audio/webm;codecs=opus',
            }),
            chunks: BlobPart[] = [];
          recorder.ondataavailable = (e) => chunks.push(e.data);
          recorder.start();
          window.repairAudio = {
            start: Date.now(),
            finish: () =>
              new Promise<string>((res) => {
                recorder.onstop = () => {
                  const reader = new FileReader();
                  reader.onload = () =>
                    res(
                      (typeof reader.result === 'string'
                        ? reader.result
                        : ''
                      ).split(',')[1]!,
                    );
                  reader.readAsDataURL(new Blob(chunks));
                };
                recorder.stop();
              }),
          };
        }
        return compressor;
      };
    });
    const page = await ctx.newPage(),
      clips: Array<[number, number]> = [];
    const began = Date.now();
    await firstOpening(page);
    for (let scene = 0; scene < 3; scene++) {
      await expect(page.locator('.narration h1 [aria-hidden]')).toHaveText(
        await page.locator('.narration .sr-only').innerText(),
      );
      await page.waitForTimeout(650);
      await nextScene(page, scene);
    }
    for (let i = 0; i < 4; i++) {
      await expect(page.locator('.narration h1 [aria-hidden]')).toHaveText(
        await page.locator('.narration .sr-only').innerText(),
      );
      await page.waitForTimeout(550);
      await button(page, 'Continue').click();
    }
    await button(page, 'Yes!').click();
    for (const [i, l] of awakeningLab.entries()) {
      const entering = Date.now();
      if (i) {
        await brief(page, i);
        await start(page);
      }
      await executeSolution(page, i);
      await expect(page.getByRole('dialog')).toBeVisible({ timeout: 14000 });
      await page.waitForTimeout(900);
      if (i === 3) clips.push([began, Date.now()]);
      else if ([6, 9, 12].includes(i)) clips.push([entering, Date.now()]);
      if (!l.boss) await button(page, 'Map').click();
    }
    const track = await page.evaluate(async () => {
      const a = window.repairAudio!;
      return { at: a.start, data: await a.finish() };
    });
    const endTime = Date.now(),
      video = page.video()!;
    await page.close();
    await video.saveAs(join(temp, 'raw.webm'));
    await writeFile(
      join(temp, 'sound.webm'),
      Buffer.from(track.data, 'base64'),
    );
    const probe = await run('ffprobe', [
      '-v',
      'error',
      '-show_entries',
      'format=duration',
      '-of',
      'csv=p=0',
      join(temp, 'raw.webm'),
    ]);
    const videoStart = endTime - Number(probe.stdout.trim()) * 1000;
    const filters = clips.flatMap(([a, b], i) => {
      const from = Math.max(0, (a - videoStart) / 1000),
        end = (b - videoStart) / 1000;
      return [
        '[0:v]trim=start=' +
          from +
          ':end=' +
          end +
          ',setpts=PTS-STARTPTS[v' +
          i +
          ']',
        '[1:a]adelay=' +
          Math.max(0, Math.round(track.at - videoStart)) +
          ':all=1,atrim=start=' +
          from +
          ':end=' +
          end +
          ',asetpts=PTS-STARTPTS[a' +
          i +
          ']',
      ];
    });
    filters.push(
      clips.map((_, i) => '[v' + i + '][a' + i + ']').join('') +
        'concat=n=' +
        clips.length +
        ':v=1:a=1[v][a]',
    );
    await run('ffmpeg', [
      '-v',
      'error',
      '-y',
      '-i',
      join(temp, 'raw.webm'),
      '-i',
      join(temp, 'sound.webm'),
      '-filter_complex',
      filters.join(';'),
      '-map',
      '[v]',
      '-map',
      '[a]',
      '-c:v',
      'libvpx-vp9',
      '-deadline',
      'realtime',
      '-cpu-used',
      '6',
      '-b:v',
      '650k',
      '-c:a',
      'libopus',
      join(dir, 'repairs.webm'),
    ]);
  } finally {
    await ctx.close();
    await rm(temp, { recursive: true, force: true });
  }
});

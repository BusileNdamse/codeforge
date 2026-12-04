import type { Browser, Page } from '@playwright/test';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { Buffer } from 'node:buffer';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const run = promisify(execFile);
interface AudioCapture {
  start: number;
  finish: () => Promise<string>;
}
declare global {
  interface Window {
    repairAudio?: AudioCapture;
  }
}
export async function recordReview(
  browser: Browser,
  baseURL: string,
  dir: string,
  file: string,
  play: (page: Page, clips: [number, number][]) => Promise<void>,
) {
  await mkdir(dir, { recursive: true });
  const temp = await mkdtemp(join(tmpdir(), 'forge-repairs-')),
    size = { width: 390, height: 844 };
  const ctx = await browser.newContext({
    baseURL,
    viewport: size,
    recordVideo: { dir: temp, size },
  });
  try {
    await ctx.addInitScript(() => {
      // Tap the real master bus for the review soundtrack without modifying game code.
      // eslint-disable-next-line @typescript-eslint/unbound-method -- The recorder delegates to the native method using its original AudioContext receiver.
      const original = AudioContext.prototype.createWaveShaper;
      AudioContext.prototype.createWaveShaper = function () {
        const ceiling = original.call(this);
        if (!window.repairAudio) {
          const destination = this.createMediaStreamDestination();
          ceiling.connect(destination);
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
        return ceiling;
      };
    });
    const page = await ctx.newPage(),
      clips: Array<[number, number]> = [];
    await play(page, clips);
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
      join(dir, file),
    ]);
  } finally {
    await ctx.close();
    await rm(temp, { recursive: true, force: true });
  }
}

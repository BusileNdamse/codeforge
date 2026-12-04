import { test, expect } from '@playwright/test';
test('a busy four-second mix stays below the master ceiling', async ({
  page,
}) => {
  await page.goto('http://127.0.0.1:5179/');
  const result = await page.evaluate(async () => {
    const path = '/src/audio/synth.ts';
    const { createGraph } = (await import(
      /* @vite-ignore */ path
    )) as typeof import('../src/audio/synth');
    const ctx = new OfflineAudioContext(1, 48000 * 4, 48000),
      bus = createGraph(ctx);
    const hold = (time: number, play: () => void) =>
      ctx.suspend(time).then(async () => {
        play();
        await ctx.resume();
      });
    const events = [
      hold(0.01, () => {
        bus.event('go', 1);
        bus.event('move', 1);
        bus.event('battery', 1);
      }),
      hold(0.22, () => {
        bus.event('generator', 1);
        bus.speech('Power up the island!', 'happy', 1);
      }),
      hold(0.52, () => bus.event('success', 1)),
      ...[0.58, 0.67, 0.78].map((t) => hold(t, () => bus.event('star', 1))),
    ];
    const note = ctx.createOscillator(),
      g = ctx.createGain();
    note.frequency.value = 440;
    g.gain.value = 0.18;
    note.connect(g);
    g.connect(bus.input);
    note.start();
    note.stop(3.96);
    const rendered = await ctx.startRendering();
    await Promise.all(events);
    let peak = 0,
      clipped = 0;
    for (const v of rendered.getChannelData(0)) {
      peak = Math.max(peak, Math.abs(v));
      if (Math.abs(v) >= 1) clipped++;
    }
    return { peak: 20 * Math.log10(peak), clipped };
  });
  console.log('BUSY_MIX ' + JSON.stringify(result));
  expect(result.peak).toBeGreaterThan(-12);
  expect(result.peak).toBeLessThanOrEqual(-1);
  expect(result.clipped).toBe(0);
});

import { test, expect } from '@playwright/test';
test('every effect, machine and voice has audible phone-band output at default volume', async ({
  page,
}) => {
  await page.goto('http://127.0.0.1:5179/');
  const rows = await page.evaluate(async () => {
    const modulePath = '/src/audio/synth.ts';
    const { score, pitches, createGraph } = (await import(
      /* @vite-ignore */ modulePath
    )) as typeof import('../src/audio/synth');
    const names = [...Object.keys(score), ...Object.keys(pitches)];
    const results = [];
    for (const name of names) {
      const sr = 24000,
        ctx = new OfflineAudioContext(1, sr * 3, sr),
        bus = createGraph(ctx);
      if (name in pitches)
        bus.speech('Hello!', name as keyof typeof pitches, 0.7);
      else bus.event(name as keyof typeof score, 0.8);
      const rendered = await ctx.startRendering(),
        data = rendered.getChannelData(0);
      // Compare total energy to the same signal passed through a fourth-order 300 Hz high-pass.
      const filtered = new OfflineAudioContext(1, data.length, sr),
        src = filtered.createBufferSource();
      src.buffer = rendered;
      const a = filtered.createBiquadFilter(),
        b = filtered.createBiquadFilter();
      for (const [filter, q] of [
        [a, 0.541196],
        [b, 1.306563],
      ] as const) {
        filter.type = 'highpass';
        filter.frequency.value = 300;
        filter.Q.value = 20 * Math.log10(q);
      }
      src.connect(a);
      a.connect(b);
      b.connect(filtered.destination);
      src.start();
      const high = (await filtered.startRendering()).getChannelData(0);
      let peak = 0,
        sum = 0,
        hi = 0,
        last = 1;
      for (let i = 0; i < data.length; i++) {
        const v = Math.abs(data[i]!);
        peak = Math.max(v, peak);
        sum += v * v;
        hi += high[i]! ** 2;
        if (v > 0.0005) last = i + 1;
      }
      results.push({
        name,
        peak: 20 * Math.log10(peak),
        rms: Math.sqrt(sum / last),
        share: hi / sum,
      });
    }
    return results;
  });
  console.log('AUDIO_METRICS ' + JSON.stringify(rows));
  for (const row of rows) {
    expect(row.peak, row.name).toBeGreaterThan(-12);
    expect(row.peak, row.name).toBeLessThan(-1);
    expect(row.rms, row.name).toBeGreaterThan(0.035);
    expect(row.share, row.name).toBeGreaterThanOrEqual(0.6);
  }
});

test('the browser plays a queued gesture sound after resume and expires older sounds', async ({
  page,
}) => {
  await page.goto('http://127.0.0.1:5179/');
  const result = await page.evaluate(async () => {
    const path = '/src/audio/synth.ts',
      { createSynth } = (await import(
        /* @vite-ignore */ path
      )) as typeof import('../src/audio/synth');
    const ctx = new AudioContext();
    await ctx.suspend();
    const resume = ctx.resume.bind(ctx),
      oscillator = ctx.createOscillator.bind(ctx);
    let now = 0,
      count = 0,
      calls = 0;
    let release = () => {};
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    ctx.resume = async () => {
      calls++;
      await held;
      await resume();
    };
    ctx.createOscillator = () => {
      count++;
      return oscillator();
    };
    const synth = createSynth(
      () => ctx,
      () => now,
    );
    synth.unlock();
    synth.play('go');
    now = 151;
    synth.play('button');
    const before = count;
    release();
    await held;
    if (ctx.state !== 'running')
      await new Promise<void>((resolve) =>
        ctx.addEventListener('statechange', () => resolve(), { once: true }),
      );
    await Promise.resolve();
    const after = count;
    await ctx.close();
    return { before, after, calls };
  });
  expect(result).toEqual({ before: 0, after: 2, calls: 1 });
});

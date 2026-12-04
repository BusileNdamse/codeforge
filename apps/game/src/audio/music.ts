import { themes, type Theme } from '@codeforge/content';
export function scheduleNote(
  ctx: BaseAudioContext,
  bus: AudioNode,
  hz: number,
  at: number,
  beat: number,
) {
  const osc = ctx.createOscillator(),
    env = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.value = hz;
  env.gain.setValueAtTime(0.0001, at);
  env.gain.linearRampToValueAtTime(0.38, at + 0.014);
  env.gain.exponentialRampToValueAtTime(0.0001, at + beat * 0.85);
  osc.connect(env);
  env.connect(bus);
  osc.onended = () => {
    osc.disconnect();
    env.disconnect();
  };
  osc.start(at);
  osc.stop(at + beat * 0.9);
}
export function scoreStep(
  ctx: BaseAudioContext,
  track: AudioNode,
  current: Theme,
  step: number,
  next: number,
  awake = false,
) {
  const score = themes[current],
    beat = 30 / score.bpm;
  const bar = Math.floor(step / 8) % 8,
    root = score.roots[bar]!,
    interval = score.motif[step % 8]!;
  if (interval)
    scheduleNote(
      ctx,
      track,
      root * interval * (current === 'opening' && awake ? 1.25 : 1),
      next,
      beat,
    );
  if (step % 8 === 0) scheduleNote(ctx, track, root, next, beat * 1.75);
}
export function createMusic(ctx: AudioContext, input: AudioNode) {
  const output = ctx.createGain(),
    duck = ctx.createGain();
  output.connect(duck);
  duck.connect(input);
  let current: Theme | null = null,
    track: GainNode | undefined,
    timer: ReturnType<typeof setInterval> | undefined,
    awake = false,
    step = 0,
    next = 0,
    duckUntil = 0;
  function tick() {
    if (!current || !track || ctx.state !== 'running') return;
    const begin = performance.now(),
      score = themes[current],
      beat = 30 / score.bpm;
    if (next < ctx.currentTime) next = ctx.currentTime + 0.012;
    while (next < ctx.currentTime + 0.24) {
      scoreStep(ctx, track, current, step, next, awake);
      step = (step + 1) % 64;
      next += beat;
    }
    if (import.meta.env.MODE === 'benchmark')
      performance.measure('music-schedule', {
        start: begin,
        end: performance.now(),
      });
  }
  function change(theme: Theme | null, volume: number, woken: boolean) {
    awake = woken;
    output.gain.setTargetAtTime(volume, ctx.currentTime, 0.025);
    if (current === theme) return;
    const previous = track;
    current = theme;
    clearInterval(timer);
    track = undefined;
    if (previous) {
      previous.gain.cancelScheduledValues(ctx.currentTime);
      previous.gain.setTargetAtTime(0, ctx.currentTime, 0.09);
      setTimeout(() => previous.disconnect(), 550);
    }
    if (!theme) return;
    track = ctx.createGain();
    track.gain.setValueAtTime(0.0001, ctx.currentTime);
    track.gain.linearRampToValueAtTime(
      themes[theme].gain,
      ctx.currentTime + 0.42,
    );
    track.connect(output);
    step = 0;
    next = ctx.currentTime + 0.016;
    tick();
    timer = setInterval(tick, 90);
  }
  return {
    change,
    duck(seconds: number) {
      const now = ctx.currentTime;
      duckUntil = Math.max(duckUntil, now + seconds);
      duck.gain.cancelScheduledValues(now);
      duck.gain.setTargetAtTime(0.398, now, 0.025);
      duck.gain.setTargetAtTime(1, duckUntil, 0.1);
    },
    status: () => ({
      theme: current,
      step,
      ducked: ctx.currentTime < duckUntil,
      gain: duck.gain.value,
    }),
  };
}

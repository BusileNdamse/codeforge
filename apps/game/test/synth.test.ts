import { it, expect, vi } from 'vitest';
import { createSynth, score, type Sound } from '../src/audio/synth';
import { defaults } from '../src/save/settings';
function audio() {
  const param = () => ({
    value: 0,
    linearRampToValueAtTime: vi.fn(),
    setValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
  });
  const osc = () => ({
    frequency: param(),
    connect: vi.fn(),
    disconnect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    type: '',
    onended: null,
  });
  const voices: ReturnType<typeof osc>[] = [];
  const context = {
    currentTime: 2,
    state: 'running',
    destination: {},
    sampleRate: 24000,
    addEventListener: vi.fn(),
    resume: vi.fn(() => Promise.resolve()),
    createWaveShaper: () => ({ connect: vi.fn() }),
    createDynamicsCompressor: () => ({
      threshold: param(),
      attack: param(),
      knee: param(),
      ratio: param(),
      connect: vi.fn(),
    }),
    createBuffer: () => ({ getChannelData: () => new Float32Array(24000) }),
    createBiquadFilter: () => ({ ...osc(), Q: param() }),
    createBufferSource: osc,
    createOscillator: vi.fn(() => {
      const v = osc();
      voices.push(v);
      return v;
    }),
    createGain: () => ({
      gain: param(),
      connect: vi.fn(),
      disconnect: vi.fn(),
    }),
  };
  const factory = vi.fn(() => context as unknown as AudioContext);
  let time = 0;
  return {
    synth: createSynth(factory, () => time),
    clock: (t: number) => {
      time = t;
    },
    context,
    factory,
    voices,
  };
}
it.each(Object.keys(score) as Sound[])(
  'schedules the %s score with the audio clock',
  (key) => {
    const { synth, factory, voices } = audio();
    expect(factory).not.toHaveBeenCalled();
    synth.unlock();
    synth.play(key);
    expect(voices.length).toBe(score[key].length * 2);
    score[key].forEach(([instrument, from, to, duration, delay = 0], i) => {
      const v = voices[i * 2]!,
        start = 2 + delay;
      expect(v.type).toBe(instrument === 'impact' ? 'triangle' : 'sine');
      expect(v.start).toHaveBeenCalledWith(start);
      expect(v.frequency.setValueAtTime).toHaveBeenCalledWith(from, start);
      expect(v.frequency.exponentialRampToValueAtTime).toHaveBeenCalledWith(
        to,
        start + duration,
      );
    });
  },
);
it('caps speech, bounds polyphony and stops active notes on mute', () => {
  const { synth, context, voices } = audio();
  synth.unlock();
  synth.speak('A battery is absolutely delicious today.', 'happy');
  expect(context.createOscillator).toHaveBeenCalledTimes(12);
  for (let i = 0; i < 20; i++) synth.play('success');
  expect(context.createOscillator).toHaveBeenCalledTimes(32);
  synth.configure({ ...defaults, muted: true });
  expect(voices[0]!.stop).toHaveBeenCalledTimes(2);
  synth.speak('Hello', 'idle');
  synth.play('move');
  expect(context.createOscillator).toHaveBeenCalledTimes(32);
});

it('plays the fresh unlocking sound once and discards the stale request', async () => {
  const { synth, context, voices, clock } = audio();
  context.state = 'suspended';
  let finish = () => {};
  context.resume.mockImplementation(
    () =>
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
  );
  synth.play('go');
  expect(voices).toHaveLength(0);
  synth.unlock();
  clock(151);
  synth.play('button');
  expect(voices).toHaveLength(0);
  context.state = 'running';
  finish();
  await Promise.resolve();
  expect(voices).toHaveLength(2);
  expect(voices[0]!.frequency.setValueAtTime).toHaveBeenCalledWith(680, 2);
});
it.each(['happy', 'proud', 'worried', 'dizzy', 'sleepy', 'excited'] as const)(
  'plays a short %s chirp only with voice sound enabled',
  (mood) => {
    const { synth, voices } = audio();
    synth.unlock();
    synth.configure({ ...defaults, voice: 0 });
    synth.chirp(mood);
    expect(voices.length).toBe(0);
    synth.configure({ ...defaults, muted: true });
    synth.chirp(mood);
    expect(voices.length).toBe(0);
    synth.configure({ ...defaults, muted: false, voice: 1 });
    synth.chirp(mood);
    expect(voices.length).toBeGreaterThanOrEqual(4);
    expect(voices.length).toBeLessThanOrEqual(6);
  },
);

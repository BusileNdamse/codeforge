import { it, expect, vi } from 'vitest';
import { createSynth, score, type Sound } from '../src/audio/synth';
import { defaults } from '../src/save/settings';
function audio() {
  const param = () => ({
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
  return { synth: createSynth(factory), context, factory, voices };
}
it.each(Object.keys(score) as Sound[])(
  'schedules the %s score with the audio clock',
  (key) => {
    const { synth, factory, voices } = audio();
    synth.play(key);
    expect(factory).not.toHaveBeenCalled();
    synth.unlock();
    synth.play(key);
    expect(voices.length).toBe(score[key].length);
    score[key].forEach(([from, to, duration, shape, delay = 0], i) => {
      const v = voices[i]!,
        start = 2 + delay;
      expect(v.type).toBe(shape);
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
  expect(context.createOscillator).toHaveBeenCalledTimes(6);
  for (let i = 0; i < 20; i++) synth.play('success');
  expect(context.createOscillator).toHaveBeenCalledTimes(12);
  synth.configure({ ...defaults, muted: true });
  expect(voices[0]!.stop).toHaveBeenCalledTimes(2);
  synth.speak('Hello', 'idle');
  synth.play('move');
  expect(context.createOscillator).toHaveBeenCalledTimes(12);
});

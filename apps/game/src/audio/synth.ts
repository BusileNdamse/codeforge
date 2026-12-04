import type { Mood } from '@codeforge/content';
import { defaults, type Settings } from '../save/settings';
type Note = readonly [number, number, number, OscillatorType, number?];
const notes = (
  wave: OscillatorType,
  duration: number,
  ...pitch: number[]
): Note[] => pitch.map((hz, i) => [hz, hz, duration, wave, i * duration * 0.9]);
export const score = {
  tap: [[430, 180, 0.065, 'sine']],
  add: [[680, 340, 0.035, 'triangle']],
  go: [[140, 760, 0.19, 'sawtooth']],
  move: [
    [120, 200, 0.16, 'triangle'],
    [80, 45, 0.055, 'sine', 0.14],
  ],
  turn: [[410, 180, 0.16, 'triangle']],
  battery: notes('sine', 0.08, 660, 880, 1320),
  lift: [[120, 350, 0.12, 'square']],
  drop: [[150, 48, 0.12, 'sine']],
  wave: notes('sine', 0.08, 560, 760),
  wall: [
    [92, 45, 0.07, 'square'],
    [370, 110, 0.22, 'triangle', 0.06],
  ],
  hole: [[910, 70, 0.4, 'sine']],
  success: notes('triangle', 0.105, 392, 494, 587, 784),
  star: notes('sine', 0.14, 700),
  credit: notes('triangle', 0.035, 900),
  button: notes('sine', 0.035, 280),
  boot: [
    [85, 460, 0.55, 'triangle'],
    [320, 720, 0.2, 'sine', 0.4],
  ],
} satisfies Record<string, readonly Note[]>;
export type Sound = keyof typeof score;
const pitches: Record<Mood, number> = {
  sleepy: 220,
  idle: 450,
  happy: 680,
  curious: 520,
  surprised: 790,
  dizzy: 350,
  proud: 600,
  worried: 310,
};
export function createSynth(make: () => AudioContext) {
  let ctx: AudioContext | undefined,
    settings = defaults;
  const active = new Set<OscillatorNode>();
  function unlock() {
    try {
      ctx ??= make();
      if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
    } catch {
      /* Audio is optional on shared devices. */
    }
  }
  function tone(note: Note, volume: number, scale = 1) {
    if (
      !ctx ||
      ctx.state !== 'running' ||
      settings.muted ||
      volume <= 0 ||
      active.size >= 12
    )
      return;
    const [from, to, duration, wave, delay = 0] = note,
      t = ctx.currentTime + delay;
    const osc = ctx.createOscillator(),
      gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(from * scale, t);
    osc.frequency.exponentialRampToValueAtTime(to * scale, t + duration);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.065 * volume + 0.0001, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    active.add(osc);
    osc.onended = () => {
      active.delete(osc);
      osc.disconnect();
      gain.disconnect();
    };
    osc.start(t);
    osc.stop(t + duration + 0.002);
  }
  return {
    unlock,
    configure(next: Settings) {
      settings = next;
      if (next.muted) for (const osc of active) osc.stop();
    },
    play(event: Sound, scale = 1) {
      for (const note of score[event]) tone(note, settings.effects, scale);
    },
    speak(line: string, mood: Mood) {
      const count = Math.min(6, line.match(/[aeiouy]+/gi)?.length ?? 1);
      for (let i = 0; i < count; i++) {
        const hz = pitches[mood] * (1 + (i % 3) * 0.09);
        tone(
          [hz, hz * (mood === 'dizzy' ? 0.65 : 1.1), 0.045, 'sine', i * 0.074],
          settings.voice,
        );
      }
    },
  };
}
export const synth = createSynth(() => {
  const Context =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Context) throw Error('Audio unavailable');
  return new Context();
});

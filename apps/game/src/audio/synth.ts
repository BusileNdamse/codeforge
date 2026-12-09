import type { Mood } from '@codeforge/content';
import { defaults, type Settings } from '../save/settings';

type Instrument = 'bell' | 'motor' | 'impact' | 'air' | 'voice';
type Note = readonly [Instrument, number, number, number, number?];
const chord = (...hz: number[]): Note[] =>
  hz.map((f, i) => ['bell', f, f, 0.15, i * 0.12]);
export const score = {
  tap: [['bell', 820, 620, 0.12]],
  add: [['bell', 960, 740, 0.115]],
  go: [['air', 560, 2200, 0.23]],
  move: [
    ['motor', 520, 620, 0.13],
    ['impact', 430, 335, 0.09, 0.12],
  ],
  turn: [['motor', 810, 540, 0.18]],
  battery: chord(760, 1020, 1520),
  lift: [['impact', 370, 500, 0.13]],
  drop: [['impact', 475, 315, 0.14]],
  wave: chord(850, 1150),
  wall: [
    ['impact', 480, 345, 0.1],
    ['motor', 730, 410, 0.2, 0.08],
  ],
  hole: [['motor', 1410, 420, 0.4]],
  success: chord(660, 830, 990, 1320),
  star: chord(910),
  credit: chord(1520),
  caught: chord(1420, 890, 1650),
  button: [['bell', 680, 620, 0.115]],
  boot: [
    ['motor', 420, 980, 0.48],
    ['bell', 820, 1330, 0.24, 0.32],
  ],
  test: chord(740, 990, 1480),
  track: [
    ['impact', 650, 410, 0.12],
    ['impact', 690, 430, 0.13, 0.19],
  ],
  points: [
    ['motor', 580, 830, 0.18],
    ['impact', 750, 470, 0.12, 0.21],
  ],
  gate: [['motor', 620, 460, 0.4]],
  cable: [['motor', 500, 860, 0.42]],
  turbine: [['air', 610, 1610, 0.64]],
  water: [['bell', 610, 920, 0.32]],
  dynamo: [['motor', 520, 1230, 0.55]],
  freight: [
    ['impact', 660, 430, 0.16],
    ['motor', 450, 790, 0.34, 0.12],
  ],
  crystal: chord(830, 1046, 1244),
  signal: chord(780, 980),
  platform: chord(690, 850, 1010),
  beacon: chord(880, 1320, 880),
  clock: chord(660, 830, 990, 660, 830, 990),
  lamp: [['motor', 480, 640, 0.32]],
  charger: chord(700, 880, 1100, 1400),
  tower: chord(900, 1200, 1600),
  hallway: chord(650, 790, 930, 1070),
  elevator: [['motor', 420, 790, 0.48]],
  fan: [['air', 640, 1350, 0.52]],
  pump: [
    ['impact', 420, 350, 0.12],
    ['motor', 520, 790, 0.22, 0.12],
    ['impact', 490, 380, 0.14, 0.32],
  ],
  greenhouse: chord(750, 940, 1175, 1500),
  radio: [
    ['air', 1180, 780, 0.045],
    ...chord(740, 930, 1110).map(([v, a, b, d, t]): Note => [
      v,
      a,
      b,
      d,
      (t ?? 0) + 0.06,
    ]),
    ...chord(880, 1110, 1480).map(([v, a, b, d, t]): Note => [
      v,
      a,
      b,
      d,
      (t ?? 0) + 0.78,
    ]),
    ['bell', 990, 990, 0.5, 1.5],
  ],
  bridge: [
    ['impact', 450, 340, 0.12],
    ['air', 720, 490, 0.38, 0.08],
  ],
  crane: [
    ['motor', 610, 870, 0.33],
    ['motor', 860, 560, 0.25, 0.32],
  ],
  doors: [
    ['air', 570, 1200, 0.4],
    ['impact', 415, 330, 0.13, 0.36],
  ],
  generator: [
    ['motor', 380, 730, 0.64],
    ['air', 620, 1500, 0.5, 0.45],
    ['bell', 990, 1320, 0.23, 0.58],
  ],
} satisfies Record<string, Note[]>;
export type Sound = keyof typeof score;
export const pitches: Record<Mood, number> = {
  sleepy: 580,
  idle: 700,
  happy: 920,
  curious: 810,
  surprised: 990,
  dizzy: 780,
  proud: 860,
  worried: 650,
};

// Offline measurements and live speakers use this same instrument and master bus.
export function createGraph(ctx: BaseAudioContext) {
  const master = ctx.createGain(),
    limiter = ctx.createDynamicsCompressor();
  master.gain.value = 0.8;
  limiter.threshold.value = -6;
  limiter.knee.value = 0;
  limiter.attack.value = 0.001;
  limiter.ratio.value = 20;
  master.connect(limiter);
  // A compressor has finite attack time. Bound even its first transient.
  const ceiling = ctx.createWaveShaper();
  const curve = new Float32Array(4097);
  for (let i = 0; i < curve.length; i++) {
    const x = (2 * i) / (curve.length - 1) - 1;
    curve[i] = Math.sign(x) * Math.min(Math.abs(x), 0.885);
  }
  ceiling.curve = curve;
  limiter.connect(ceiling);
  ceiling.connect(ctx.destination);
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate),
    samples = noise.getChannelData(0);
  let seed = 7631;
  for (let i = 0; i < samples.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    samples[i] = seed / 2147483648 - 1;
  }
  const active = new Set<AudioScheduledSourceNode>();
  function tone(
    [kind, from, to, length, delay = 0]: Note,
    volume: number,
    scale = 1,
  ) {
    if (
      volume <= 0 ||
      active.size + (kind === 'impact' || kind === 'air' ? 3 : 2) > 32
    )
      return;
    const at = ctx.currentTime + delay,
      end = at + length;
    function route(
      source: AudioScheduledSourceNode,
      weight: number,
      filter?: BiquadFilterNode,
    ) {
      const gain = ctx.createGain(),
        peak = (kind === 'voice' ? 0.25 : 0.31) * volume * weight;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.linearRampToValueAtTime(
        peak,
        at + Math.min(length * 0.2, 0.012),
      );
      gain.gain.setValueAtTime(peak, at + length * 0.7);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      if (filter) {
        source.connect(filter);
        filter.connect(gain);
      } else source.connect(gain);
      gain.connect(master);
      active.add(source);
      source.onended = () => {
        active.delete(source);
        source.disconnect();
        filter?.disconnect();
        gain.disconnect();
      };
      source.start(at);
      source.stop(end + 0.002);
    }
    function oscillator(mult: number, weight: number, shape: OscillatorType) {
      const osc = ctx.createOscillator();
      osc.type = shape;
      osc.frequency.setValueAtTime(from * mult * scale, at);
      osc.frequency.exponentialRampToValueAtTime(to * mult * scale, end);
      route(osc, weight);
    }
    if (kind === 'air' || kind === 'impact') {
      const src = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter();
      src.buffer = noise;
      src.loop = true;
      filter.type = 'bandpass';
      filter.Q.value = 0.75;
      filter.frequency.setValueAtTime(kind === 'impact' ? 1500 : from, at);
      filter.frequency.exponentialRampToValueAtTime(
        kind === 'impact' ? 850 : to,
        end,
      );
      route(src, 1.55, filter);
    }
    oscillator(1, 1, kind === 'impact' ? 'triangle' : 'sine');
    oscillator(1.0007, 0.92, 'triangle');
  }
  return {
    input: master,
    event: (name: Sound, volume: number, scale = 1) => {
      for (const n of score[name])
        tone(n, name === 'generator' ? volume * 0.78 : volume, scale);
    },
    chirp(mood: Mood | 'excited', volume: number) {
      const notes =
        mood === 'excited'
          ? [740, 990, 1240]
          : mood === 'dizzy'
            ? [780, 530, 680]
            : mood === 'sleepy'
              ? [440, 310]
              : mood === 'worried'
                ? [650, 560]
                : mood === 'proud'
                  ? [660, 825, 990]
                  : [pitches[mood], pitches[mood] * 1.25];
      notes.forEach((hz, i) =>
        tone(['voice', hz, hz * 1.08, 0.082, i * 0.095], volume),
      );
    },
    speech(line: string, mood: Mood, volume: number) {
      const count = Math.min(6, line.match(/[aeiouy]+/gi)?.length ?? 1);
      for (let i = 0; i < count; i++) {
        const hz = pitches[mood] * (1 + (i % 3) * 0.06);
        tone(
          [
            'voice',
            hz,
            hz * (mood === 'dizzy' ? 0.77 : 1.06),
            0.068,
            i * 0.087,
          ],
          volume,
        );
      }
    },
    stop() {
      for (const node of active) node.stop();
    },
  };
}
export function createSynth(
  make: () => AudioContext,
  now = () => performance.now(),
) {
  let ctx: AudioContext | undefined,
    graph: ReturnType<typeof createGraph> | undefined,
    settings = defaults;
  const ready = new Set<() => void>();
  let queue: { at: number; play: () => void }[] = [];
  function flush() {
    ready.forEach((fn) => fn());
    if (ctx?.state !== 'running') return;
    const pending = queue;
    queue = [];
    for (const item of pending) if (now() - item.at <= 150) item.play();
  }
  function unlock() {
    try {
      if (!ctx) {
        ctx = make();
        graph = createGraph(ctx);
        ctx.addEventListener('statechange', flush);
      }
      if (ctx.state === 'running') flush();
      else void ctx.resume().then(flush, () => {});
    } catch {
      /* Devices without Web Audio retain the visual experience. */
    }
  }
  function request(play: () => void) {
    if (settings.muted) return;
    if (ctx?.state === 'running') play();
    else {
      queue = queue.filter((i) => now() - i.at <= 150).slice(-15);
      queue.push({ at: now(), play });
    }
  }
  return {
    unlock,
    onRunning(fn: () => void) {
      ready.add(fn);
      return () => {
        ready.delete(fn);
      };
    },
    musicBus: () =>
      ctx && graph && ctx.state === 'running'
        ? { ctx, input: graph.input }
        : undefined,
    state: () => ctx?.state ?? 'unavailable',
    sampleRate: () => ctx?.sampleRate,
    running: () => ctx?.state === 'running',
    configure(value: Settings) {
      settings = value;
      if (value.muted) {
        queue = [];
        graph?.stop();
      }
    },
    play(name: Sound, scale = 1) {
      request(() => graph?.event(name, settings.effects, scale));
    },
    chirp(mood: Mood | 'excited') {
      request(() => graph?.chirp(mood, settings.voice));
    },
    speak(line: string, mood: Mood) {
      request(() => graph?.speech(line, mood, settings.voice));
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

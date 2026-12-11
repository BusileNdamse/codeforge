import { configureReading, read } from './narration';
import audioCopy from '../i18n/english/Audio.json';
import { message } from '../i18n/messages';
import { synth, type Sound } from './synth';
import { defaults } from '../save/settings';
import type { Theme, Mood } from '@codeforge/content';
let wanted: Theme | null = null,
  awake = false,
  prefs = defaults;
let music: ReturnType<typeof import('./music').createMusic> | undefined;
let loading = false;
function syncMusic() {
  const bus = synth.musicBus();
  const theme = prefs.muted || prefs.music === 0 ? null : wanted;
  if (music) {
    music.change(theme, prefs.muted ? 0 : prefs.music, awake);
    return;
  }
  if (!bus || !theme || loading) return;
  loading = true;
  void import('./music')
    .then(({ createMusic }) => {
      music = createMusic(bus.ctx, bus.input);
      syncMusic();
    })
    .finally(() => {
      loading = false;
    });
}
export function soundtrack(theme: Theme | null, woken = false) {
  wanted = theme;
  awake = woken;
  syncMusic();
}
export const musicStatus = () =>
  music?.status() ?? { theme: null, step: 0, ducked: false, gain: 1 };
export function duckMusic(seconds: number) {
  music?.duck(seconds);
}
export const diagnostics = () =>
  message(audioCopy.status, {
    state: message(synth.state()),
    rate: synth.sampleRate()
      ? message(audioCopy.hertz, { rate: synth.sampleRate() })
      : message(audioCopy.noRate),
  });
let blocked = false;
const listeners = new Set<() => void>();
export const audioBlocked = () => blocked;
export function subscribeAudio(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
function check() {
  const next = !synth.running();
  if (blocked !== next) {
    blocked = next;
    listeners.forEach((fn) => fn());
  }
}
export function bindAudio() {
  const events = [
    'pointerdown',
    'pointerup',
    'touchend',
    'click',
    'keydown',
  ] as const;
  const unlisten = synth.onRunning(() => {
    check();
    syncMusic();
  });
  function unlock() {
    synth.unlock();
    check();
  }
  function click(e: MouseEvent) {
    if (e.target instanceof Element && e.target.closest('button'))
      synth.play('button');
  }
  for (const event of events) document.addEventListener(event, unlock, true);
  document.addEventListener('click', click, true);
  return () => {
    unlisten();
    for (const event of events)
      document.removeEventListener(event, unlock, true);
    document.removeEventListener('click', click, true);
  };
}
export function configureAudio(value: Parameters<typeof synth.configure>[0]) {
  prefs = value;
  configureReading(value);
  synth.configure(value);
  syncMusic();
}
export function sound(name: Sound, scale = 1) {
  synth.play(name, scale);
}
export function chirp(mood: Mood | 'excited') {
  if (!document.hidden) synth.chirp(mood);
}
export function speak(line: string, mood: Mood) {
  if (prefs.voice > 0 && !prefs.muted) duckMusic(0.65);
  synth.speak(line, mood);
  read(message(line), duckMusic, 550);
}
export function testSound() {
  synth.unlock();
  synth.play('test');
}

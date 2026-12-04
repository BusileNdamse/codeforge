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
  let timer: ReturnType<typeof setTimeout> | undefined;
  const unlisten = synth.onRunning(() => {
    check();
    syncMusic();
  });
  function unlock() {
    synth.unlock();
    if (synth.running()) check();
    else if (timer === undefined)
      timer = setTimeout(() => {
        timer = undefined;
        check();
      }, 1000);
  }
  function click(e: MouseEvent) {
    if (e.target instanceof Element && e.target.closest('button'))
      synth.play('button');
  }
  document.addEventListener('pointerdown', unlock, true);
  document.addEventListener('keydown', unlock, true);
  document.addEventListener('click', click, true);
  return () => {
    unlisten();
    clearTimeout(timer);
    document.removeEventListener('pointerdown', unlock, true);
    document.removeEventListener('keydown', unlock, true);
    document.removeEventListener('click', click, true);
  };
}
export function configureAudio(value: Parameters<typeof synth.configure>[0]) {
  prefs = value;
  synth.configure(value);
  syncMusic();
}
export function sound(name: Sound, scale = 1) {
  synth.play(name, scale);
}
export function speak(line: string, mood: Mood) {
  if (prefs.voice > 0 && !prefs.muted) duckMusic(0.65);
  synth.speak(line, mood);
}
export function testSound() {
  synth.unlock();
  synth.play('test');
}

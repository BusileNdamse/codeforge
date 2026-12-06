import { defaults, type Settings } from '../save/settings';
let preferences = defaults;
let running = false;
let pending: ReturnType<typeof setTimeout> | undefined;
let duckTimer: ReturnType<typeof setInterval> | undefined;
let current: SpeechSynthesisUtterance | undefined;
function engine() {
  return typeof window !== 'undefined' &&
    typeof window.SpeechSynthesisUtterance === 'function'
    ? window.speechSynthesis
    : undefined;
}
function voice(language: string) {
  const base = language.toLowerCase().split('-')[0];
  const voices =
    engine()
      ?.getVoices?.()
      .filter((v) => v.localService) ?? [];
  return (
    voices.find((v) => v.lang.toLowerCase() === language.toLowerCase()) ??
    voices.find((v) => v.lang.toLowerCase().split(/[-_]/)[0] === base)
  );
}
export function hasVoice(language = preferences.locale) {
  return !!voice(language);
}
export function observeVoices(fn: () => void) {
  const synth = engine();
  synth?.addEventListener?.('voiceschanged', fn);
  return () => synth?.removeEventListener?.('voiceschanged', fn);
}
let speaking = false;
let lastText: string | undefined;
const queued: (() => void)[] = [];
const listeners = new Set<() => void>();
export const isReading = () => speaking;
export function observeReading(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
function state(active: boolean) {
  speaking = active;
  listeners.forEach((fn) => fn());
}
const waiting = new Set<() => void>();
export function afterReading(next: () => void) {
  if (speaking) waiting.add(next);
  else next();
  return () => {
    waiting.delete(next);
  };
}
export function skipReading(next: () => void) {
  stopReading();
  next();
}
function complete() {
  clearInterval(duckTimer);
  current = undefined;
  const next = queued.shift();
  if (next) {
    next();
    return;
  }
  lastText = undefined;
  state(false);
  const callbacks = [...waiting];
  waiting.clear();
  callbacks.forEach((fn) => fn());
}
export function stopReading() {
  waiting.clear();
  queued.length = 0;
  lastText = undefined;
  state(false);
  clearTimeout(pending);
  clearInterval(duckTimer);
  if (current) {
    current.onend = current.onerror = null;
    current = undefined;
    engine()?.cancel();
  }
}
export function finishReading() {
  const callbacks = [...waiting];
  stopReading();
  callbacks.forEach((fn) => fn());
}
export function configureReading(settings: Settings) {
  const previous = preferences;
  preferences = settings;
  if (
    settings.locale !== previous.locale ||
    !settings.readAloud ||
    settings.muted ||
    !settings.voice
  ) {
    finishReading();
  }
}
export function planRunning(value: boolean) {
  running = value;
}
export function read(text: string, duck: (seconds: number) => void, delay = 0) {
  const selected = voice(preferences.locale);
  if (
    !selected ||
    running ||
    !preferences.readAloud ||
    preferences.muted ||
    !preferences.voice ||
    !text.trim()
  )
    return;
  if (speaking && lastText === text) return;
  lastText = text;
  const start = () => {
    state(true);
    pending = setTimeout(() => {
      if (running) {
        complete();
        return;
      }
      const phrase = new SpeechSynthesisUtterance(text);
      phrase.voice = selected;
      phrase.lang = selected.lang;
      phrase.rate = 0.9;
      phrase.volume = preferences.voice;
      current = phrase;
      phrase.onstart = () => {
        duck(0.7);
        duckTimer = setInterval(() => duck(0.7), 500);
      };
      phrase.onend = phrase.onerror = () => {
        if (current !== phrase) return;
        phrase.onend = phrase.onerror = null;
        complete();
      };
      engine()?.speak(phrase);
    }, delay);
  };
  if (speaking) queued.push(start);
  else start();
}

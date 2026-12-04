import { synth, type Sound } from './synth';
import type { Mood } from '@codeforge/content';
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
  const unlisten = synth.onRunning(check);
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
  synth.configure(value);
}
export function sound(name: Sound, scale = 1) {
  synth.play(name, scale);
}
export function speak(line: string, mood: Mood) {
  synth.speak(line, mood);
}
export function testSound() {
  synth.unlock();
  synth.play('test');
}

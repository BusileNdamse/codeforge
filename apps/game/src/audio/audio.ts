import type { Mood } from '@codeforge/content';
import type { Settings } from '../save/settings';
import type { Sound, synth } from './synth';
let player: typeof synth | undefined;
let prefs: Settings | undefined;
export function bindAudio() {
  let live = true;
  void import('./synth').then((m) => {
    if (live) {
      player = m.synth;
      if (prefs) player.configure(prefs);
    }
  });
  const unlock = () => player?.unlock();
  const click = (event: MouseEvent) => {
    if (event.target instanceof Element && event.target.closest('button'))
      player?.play('button');
  };
  document.addEventListener('pointerdown', unlock, true);
  document.addEventListener('keydown', unlock, true);
  document.addEventListener('click', click, true);
  return () => {
    live = false;
    document.removeEventListener('pointerdown', unlock, true);
    document.removeEventListener('keydown', unlock, true);
    document.removeEventListener('click', click, true);
  };
}
export function configureAudio(s: Settings) {
  prefs = s;
  player?.configure(s);
}
export function sound(event: Sound, scale = 1) {
  player?.play(event, scale);
}
export function speak(line: string, mood: Mood) {
  player?.speak(line, mood);
}

import { useSyncExternalStore } from 'react';
import { audioBlocked, subscribeAudio, testSound } from './audio';
export function SoundChip() {
  return useSyncExternalStore(subscribeAudio, audioBlocked) ? (
    <button onClick={testSound}>Tap to turn on sound</button>
  ) : null;
}

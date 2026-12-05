import englishCopy from '../i18n/english/SoundChip.json';
import { message } from '../i18n/messages';
import { useSyncExternalStore } from 'react';
import { audioBlocked, subscribeAudio, testSound } from './audio';
export function SoundChip() {
  return useSyncExternalStore(subscribeAudio, audioBlocked) ? (
    <button onClick={testSound}>{message(englishCopy.tapToTurnOnSound)}</button>
  ) : null;
}

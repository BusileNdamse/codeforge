import { useSyncExternalStore } from 'react';
import { hasVoice, observeVoices, read } from './narration';
import { duckMusic } from './audio';
import type { Language } from '../save/settings';
export function useVoice(language?: Language) {
  return useSyncExternalStore(observeVoices, () => hasVoice(language));
}
export function Speaker({text, disabled = false}: {text?: string; disabled?:boolean}) {
  const available = useVoice();
  if (!available || document.documentElement.dataset.readAloud === 'false') return null;
  return <button type="button" className="read-speaker" disabled={disabled} aria-label="Read aloud" onClick={e => {
    const panel = e.currentTarget.parentElement;
    if (panel) read(text ?? panel.innerText,duckMusic);
  }}><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9h4l5-4v14l-5-4H3zM15 8q5 4 0 8m3-11q8 7 0 14"/></svg></button>;
}

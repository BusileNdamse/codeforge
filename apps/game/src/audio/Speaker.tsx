import skipCopy from '../i18n/english/Opening.json';
import labels from '../i18n/english/Screens.json';
import englishCopy from '../i18n/english/Speaker.json';
import { presentation, message } from '../i18n/messages';
import { useSyncExternalStore } from 'react';
import {
  hasVoice,
  observeVoices,
  read,
  observeReading,
  isReading,
  finishReading,
} from './narration';
import { duckMusic } from './audio';
import type { Language } from '../save/settings';
export function useVoice(language?: Language) {
  return useSyncExternalStore(observeVoices, () => hasVoice(language));
}
function panelText(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
  if (
    !(node instanceof Element) ||
    node.matches('.read-speaker,[aria-hidden="true"],[hidden],textarea,input')
  )
    return '';
  if (node.matches('button,[role="img"]') && node.getAttribute('aria-label'))
    return node.getAttribute('aria-label')!;
  return Array.from(node.childNodes, panelText)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}
export function SkipReading() {
  const reading = useSyncExternalStore(observeReading, isReading);
  return reading ? (
    <button className="skip-reading" onClick={finishReading}>
      {message(skipCopy.skip)}
    </button>
  ) : null;
}
export function Speaker({
  text,
  disabled = false,
}: {
  text?: string | undefined;
  disabled?: boolean;
}) {
  const available = useVoice(presentation().locale);
  if (!available || document.documentElement.dataset.readAloud === 'false')
    return null;
  return (
    <button
      type="button"
      className="read-speaker"
      disabled={disabled}
      aria-label={message(englishCopy.readAloud)}
      onClick={(e) => {
        const panel = e.currentTarget.parentElement;
        if (panel)
          read(
            text === undefined ? panelText(panel) : message(text),
            duckMusic,
          );
      }}
    >
      <svg
        aria-hidden="true"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M3 9h4l5-4v14l-5-4H3zM15 8q5 4 0 8m3-11q8 7 0 14" />
      </svg>
      <span>{message(labels.read)}</span>
    </button>
  );
}

import { Speaker, SkipReading } from '../audio/Speaker';
import { message, display } from '../i18n/messages';
import { useEffect } from 'react';
import type { Mood, Look } from '@codeforge/content';
import { BoltPortrait } from '../world/BoltPortrait';
import { speak } from '../audio/audio';
export function SpeechBubble({
  lines,
  portrait,
  silent = false,
  automatic = true,
  mood = 'curious',
  look,
}: {
  portrait?: React.ReactNode;
  automatic?: boolean;
  silent?: boolean;
  lines: readonly string[];
  mood?: Mood;
  look?: Look | undefined;
}) {
  const words = lines.map((line) => message(line)).join(' ');
  useEffect(() => {
    if (!silent && automatic) speak(words, mood);
  }, [words, mood, silent, automatic]);
  return (
    <div className="bolt-speech" data-mood={mood}>
      <Speaker disabled={silent} text={words} />
      <SkipReading />
      {portrait ?? <BoltPortrait mood={mood} look={look} />}
      <div
        className="speech-text"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {lines.map((line) => (
          <p key={line}>{display(line)}</p>
        ))}
      </div>
    </div>
  );
}

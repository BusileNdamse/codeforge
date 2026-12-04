import { useEffect } from 'react';
import type { Mood, Look } from '@codeforge/content';
import { BoltPortrait } from '../world/BoltPortrait';
import { speak } from '../audio/audio';
export function SpeechBubble({
  lines,
  mood = 'curious',
  look,
}: {
  lines: readonly string[];
  mood?: Mood;
  look?: Look | undefined;
}) {
  const words = lines.join(' ');
  useEffect(() => {
    speak(words, mood);
  }, [words, mood]);
  return (
    <div className="bolt-speech" data-mood={mood}>
      <BoltPortrait mood={mood} look={look} />
      <div
        className="speech-text"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </div>
  );
}

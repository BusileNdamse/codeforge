import grove from '../i18n/english/Grove.json';
import englishCopy from '../i18n/english/BoltPortrait.json';
import { message } from '../i18n/messages';
import { useLayoutEffect, useRef } from 'react';
import type { Look, Mood } from '@codeforge/content';
import { drawFace } from './Face';
import { blinkDelay } from './expression';
export function BoltPortrait({
  still = false,
  celebrate = false,
  spark = false,
  look,
  mood = celebrate ? 'proud' : 'idle',
}: {
  still?: boolean;
  celebrate?: boolean;
  spark?: boolean;
  look?: Look | undefined;
  mood?: Mood;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = ref.current!;
    drawFace(canvas, mood, false, look, spark);
    if (
      still ||
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      mood === 'sleepy'
    )
      return;
    if (spark) {
      const flashes = [350, 530, 750, 1050].map((at, i) =>
        setTimeout(() => drawFace(canvas, mood, false, look, i % 2 === 1), at),
      );
      return () => flashes.forEach(clearTimeout);
    }
    if (look?.gyro) {
      const start = performance.now();
      const timer = setInterval(() => {
        const elapsed = performance.now() - start;
        drawFace(
          canvas,
          mood,
          elapsed % 3500 < 120,
          look,
          false,
          elapsed / 1600,
        );
      }, 125);
      return () => clearInterval(timer);
    }
    let seed = 3,
      timer: ReturnType<typeof setTimeout>;
    function blink() {
      drawFace(canvas, mood, true, look);
      timer = setTimeout(() => {
        drawFace(canvas, mood, false, look);
        timer = setTimeout(blink, blinkDelay(++seed));
      }, 115);
    }
    timer = setTimeout(blink, blinkDelay(seed));
    return () => clearTimeout(timer);
  }, [look, mood, spark, still]);
  return (
    <canvas
      ref={ref}
      width={288}
      height={288}
      className="bolt-portrait"
      data-mood={mood}
      style={{ display: 'block', width: 144, height: 144, margin: '8px auto' }}
      role="img"
      aria-label={message(englishCopy.appearance, {
        action: message(
          celebrate ? englishCopy.robotWavesHello : englishCopy.portrait,
        ),
        accessory: [
          look?.gyro && message(englishCopy.withTheGyroSpinner),
          look?.eye && message(grove.eyeLabel),
        ]
          .filter(Boolean)
          .join(' '),
        mood: message(mood),
      })}
    />
  );
}

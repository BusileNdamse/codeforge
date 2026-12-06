import grove from '../i18n/english/Grove.json';
import englishCopy from '../i18n/english/BoltPortrait.json';
import { message } from '../i18n/messages';
import { useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import type { Look, Mood } from '@codeforge/content';
import { drawFace } from './Face';
import { blinkDelay } from './expression';
import { motionQuery, subscribeMotion } from './motion';
function subscribeVisibility(notify: () => void) {
  document.addEventListener('visibilitychange', notify);
  return () => document.removeEventListener('visibilitychange', notify);
}
const isHidden = () => document.hidden;
const reduced = () => motionQuery().matches;
export function BoltPortrait({
  waving = false,
  still = false,
  celebrate = false,
  spark = false,
  look,
  mood = celebrate ? 'proud' : 'idle',
}: {
  waving?: boolean;
  still?: boolean;
  celebrate?: boolean;
  spark?: boolean;
  look?: Look | undefined;
  mood?: Mood;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const hidden = useSyncExternalStore(subscribeVisibility, isHidden);
  const reducedMotion = useSyncExternalStore(subscribeMotion, reduced);
  useLayoutEffect(() => {
    if (hidden) return;
    const canvas = ref.current!;
    drawFace(canvas, mood, false, look, spark, 0, waving);
    if (still || reducedMotion || mood === 'sleepy') return;
    if (waving) {
      let frame = 0;
      const wave = (now: number) => {
        drawFace(canvas, mood, now % 3200 < 125, look, false, now / 720, true);
        frame = requestAnimationFrame(wave);
      };
      frame = requestAnimationFrame(wave);
      return () => cancelAnimationFrame(frame);
    }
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
  }, [look, mood, spark, still, waving, hidden, reducedMotion]);
  return (
    <canvas
      ref={ref}
      data-hidden={hidden}
      data-paused={hidden || still || reducedMotion}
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

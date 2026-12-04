import { useLayoutEffect, useRef } from 'react';
import type { Look, Mood } from '@codeforge/content';
import { drawFace } from './Face';
import { blinkDelay } from './expression';
export function BoltPortrait({
  celebrate = false,
  look,
  mood = celebrate ? 'proud' : 'idle',
}: {
  celebrate?: boolean;
  look?: Look | undefined;
  mood?: Mood;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = ref.current!;
    drawFace(canvas, mood, false, look);
    if (
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      mood === 'sleepy'
    )
      return;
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
  }, [look, mood]);
  return (
    <canvas
      ref={ref}
      width={288}
      height={288}
      className="bolt-portrait"
      data-mood={mood}
      style={{ display: 'block', width: 144, height: 144, margin: '8px auto' }}
      role="img"
      aria-label={
        (celebrate ? 'Bolt waves hello' : 'Bolt') +
        (look?.gyro ? ' with the Gyro Spinner' : '') +
        ', ' +
        mood
      }
    />
  );
}

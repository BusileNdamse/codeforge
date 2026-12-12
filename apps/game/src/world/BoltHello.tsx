import { useEffect, useRef, useState, useLayoutEffect } from 'react';
import type { Look, Mood } from '@codeforge/content';
import { drawFace } from './Face';
import { motionQuery, listen } from './motion';
import {
  centered,
  lookToward,
  newReaction,
  sampleGesture,
  type Gesture,
} from './personality';
import { chirp } from '../audio/audio';
import { message } from '../i18n/messages';
import play from '../i18n/english/Play.json';
import './personality.css';

export function BoltHello({
  look,
  mood = 'idle',
  welcome: returning = false,
}: {
  look: Look;
  mood?: Mood;
  welcome?: boolean;
}) {
  const [welcome] = useState(returning);
  const canvas = useRef<HTMLCanvasElement>(null);
  const last = useRef(-Infinity);
  const [reaction, react] = useState<{ gesture: Gesture; at: number }>();
  useEffect(() => {
    if (welcome) chirp('happy');
  }, [welcome]);
  useLayoutEffect(() => {
    const el = canvas.current!,
      motion = motionQuery();
    let timer = 0,
      gaze: ReturnType<typeof lookToward> | undefined,
      age = 0,
      lastFrame = 0;
    function paint() {
      clearTimeout(timer);
      const quiet = motion.matches;
      el.dataset.hidden = String(document.hidden);
      el.dataset.paused = String(document.hidden || quiet);
      if (document.hidden) {
        lastFrame = 0;
        return;
      }
      const now = performance.now();
      age += lastFrame ? Math.min(300, now - lastFrame) : 0;
      lastFrame = now;
      const t = reaction ? now - reaction.at : Infinity;
      const move = sampleGesture(reaction?.gesture ?? 'wave', quiet ? 880 : t);
      const cycle = age % 8500;
      drawFace(
        el,
        t < 880 ? 'happy' : mood,
        !quiet && cycle % 3600 > 3450,
        look,
        false,
        age / 360,
        move.waving || (!quiet && (cycle > 7100 || (welcome && age < 1300))),
        quiet
          ? centered
          : (gaze ?? {
              x: age > 800 ? Math.sin((age - 800) / 950) * 0.5 : 0,
              y: 0,
            }),
        quiet ? 0 : move.tilt,
        quiet
          ? 1
          : move.stretch +
              (cycle > 5100 && cycle < 6100
                ? 0.075 * Math.sin(((cycle - 5100) / 1000) * Math.PI)
                : 0),
        quiet ? 0 : move.lift,
      );
      if (!quiet || t < 880)
        timer = window.setTimeout(paint, t < 880 ? 32 : 90);
    }
    function watch(e: PointerEvent) {
      const box = el.getBoundingClientRect();
      gaze = lookToward(
        e.clientX - box.left - box.width / 2,
        e.clientY - box.top - box.height / 2,
        box.width / 2,
      );
    }
    document.addEventListener('pointerdown', watch, { passive: true });
    document.addEventListener('visibilitychange', paint);
    const unlisten = listen(motion, paint);
    paint();
    return () => {
      unlisten();
      clearTimeout(timer);
      document.removeEventListener('pointerdown', watch);
      document.removeEventListener('visibilitychange', paint);
    };
  }, [look, mood, reaction, welcome]);
  return (
    <button
      className="bolt-hello"
      data-reaction={reaction?.gesture}
      onClick={() => {
        const at = performance.now();
        if (at - last.current < 1150) return;
        last.current = at;
        const gesture = newReaction();
        react({ gesture, at });
        chirp(
          gesture === 'spin'
            ? 'dizzy'
            : gesture === 'bounce'
              ? 'excited'
              : gesture === 'wave'
                ? 'sleepy'
                : 'happy',
        );
      }}
    >
      <canvas
        className="bolt-portrait"
        ref={canvas}
        data-mood={mood}
        width="288"
        height="288"
        aria-hidden="true"
      />
      <span>{message(welcome ? play.welcome : play.greetBolt)}</span>
    </button>
  );
}

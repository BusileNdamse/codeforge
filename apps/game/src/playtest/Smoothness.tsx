import { useRef, useEffect, useState } from 'react';
import { awakeningLab } from '@codeforge/content';
import { createWorld } from '@codeforge/engine';
import { prepare, simulate } from '@codeforge/runner';
import { ToyBoard } from '../world/ToyBoard';
import { motionQuery } from '../world/motion';
import englishCopy from '../i18n/english/Device.json';
import { message } from '../i18n/messages';

export function Smoothness({ onResult }: { onResult?: (s: string) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null),
    raf = useRef(0);
  const board = useRef<ToyBoard | null>(null);
  const [timing, setTiming] = useState(englishCopy.notMeasured);
  const measure = (text: string) => {
    setTiming(text);
    onResult?.(text);
  };
  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      board.current?.dispose();
    },
    [],
  );
  function benchmark() {
    const surface = canvas.current!,
      c = surface.getContext('2d');
    if (!c) {
      measure(englishCopy.canvasUnavailable);
      return;
    }
    const level = awakeningLab[12]!,
      world = createWorld(level.world);
    board.current?.dispose();
    const renderer = new ToyBoard(
      surface.width,
      surface.height,
      1,
      world,
      level.region,
      c,
      level.room,
    );
    board.current = renderer;
    const plan = prepare(level.referenceSolution, {
      unlockedCommands: level.commands,
      features: level.features,
    });
    const actions = plan.ok
      ? simulate(plan, level.world).frames.filter((f) => f.kind === 'action')
      : [];
    const quiet = motionQuery().matches;
    measure(englishCopy.measuringFor5Seconds);
    let start = 0,
      last = 0,
      frames = 0,
      worst = 0,
      draw = 0;
    function frame(now: number) {
      if (document.hidden) {
        measure(englishCopy.interruptedTryAgainWithThisPageVisible);
        return;
      }
      if (!start) {
        start = now;
        last = now;
      } else {
        frames++;
        worst = Math.max(worst, now - last);
      }
      last = now;
      const t = performance.now();
      const elapsed = (now - start) / 240,
        i = Math.floor(elapsed) % actions.length,
        f = actions[i];
      renderer.paint(
        c!,
        {
          state: f?.state ?? world,
          previous: actions[i - 1]?.state ?? world,
          frame: f,
          index: i,
          progress: elapsed % 1,
          trail: [],
          light: 0,
          time: quiet ? 1000 : now,
          reduced: quiet,
          playing: true,
          turn: undefined,
          mood: undefined,
          look: undefined,
          fallAge: 0,
        },
        1,
        0,
      );
      draw += performance.now() - t;
      if (now - start < 5000) {
        raf.current = requestAnimationFrame(frame);
        return;
      }
      measure(
        message(
          englishCopy.averageFrameValueMsWorstFrameValue2MsAverageDrawValue3M,
          {
            fps: ((frames * 1000) / (now - start)).toFixed(1),
            value: ((now - start) / frames).toFixed(2),
            value2: worst.toFixed(2),
            value3: (draw / (frames + 1)).toFixed(2),
          },
        ),
      );
    }
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(frame);
  }
  return (
    <section className="device-timing">
      <button
        disabled={timing === englishCopy.measuringFor5Seconds}
        onClick={benchmark}
      >
        {message(englishCopy.runSmoothnessTest)}
      </button>
      <canvas
        ref={canvas}
        width="320"
        height="180"
        style={{ maxWidth: '100%', height: 'auto' }}
        hidden={timing === englishCopy.notMeasured}
        aria-label={message(englishCopy.sampleGeneratorRoom)}
      />
      <p role="status">{message(timing)}</p>
    </section>
  );
}

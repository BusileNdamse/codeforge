import { useLayoutEffect, useRef } from 'react';
import type { LevelDefinition, Look } from '@codeforge/content';
import type { WorldState } from '@codeforge/engine';
import { ToyBoard } from '../world/ToyBoard';
import { motionQuery } from '../world/motion';
export function WinRoom({
  level,
  look,
  world,
  painter,
}: {
  level: LevelDefinition;
  world: WorldState;
  painter?: import('../world/RoomContext').RoomVisit['painter'];
  look?: Look | undefined;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const el = canvas.current!,
      c = el.getContext('2d');
    if (!c) return;
    const w = el.clientWidth,
      h = el.clientHeight;
    if (!w || !h) return;
    el.width = w;
    el.height = h;
    const renderer = new ToyBoard(
      w,
      h,
      1,
      world,
      level.region,
      c,
      level.room,
      painter,
    );
    const start = performance.now();
    let raf = 0;
    function draw(now: number) {
      const reduced = motionQuery().matches;
      renderer.paint(
        c!,
        {
          state: world,
          previous: world,
          frame: undefined,
          progress: 1,
          index: 0,
          trail: [],
          light: 1,
          time: reduced ? 1000 : now,
          reduced,
          playing: false,
          mood: 'proud',
          turn: undefined,
          fallAge: 0,
          look,
        },
        1,
        0,
      );
      if (!reduced && now - start < 2400) raf = requestAnimationFrame(draw);
    }
    draw(start);
    return () => {
      cancelAnimationFrame(raf);
      renderer.dispose();
    };
  }, [level, look, world, painter]);
  return <canvas ref={canvas} className="win-room" aria-hidden="true" />;
}

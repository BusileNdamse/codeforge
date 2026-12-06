import { useEffect, useRef } from 'react';
import type { LevelDefinition, Look } from '@codeforge/content';
import type { WorldState } from '@codeforge/engine';
import { ToyBoard } from '../world/ToyBoard';
import { listen, motionQuery } from '../world/motion';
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
  useEffect(() => {
    const el = canvas.current!,
      c = el.getContext('2d');
    if (!c) return;
    const motion = motionQuery();
    let frame = 0;
    let renderer: ToyBoard | undefined;
    let started = 0;
    function draw(now: number) {
      const w = el.clientWidth,
        h = el.clientHeight;
      if (!w || !h) return;
      if (!renderer || el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
        renderer?.dispose();
        renderer = new ToyBoard(
          w,
          h,
          1,
          world,
          level.region,
          c!,
          level.room,
          painter,
          'lit',
        );
      }
      if (!started) started = now;
      renderer.celebrate(
        c!,
        look,
        motion.matches ? 0 : now - started,
        !!level.boss,
      );
      if (!motion.matches && now - started < 4500)
        frame = requestAnimationFrame(draw);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    }
    const observer =
      typeof ResizeObserver === 'function' ? new ResizeObserver(refresh) : null;
    observer?.observe(el);
    window.addEventListener('resize', refresh);
    const unsubscribe = listen(motion, refresh);
    refresh();
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      unsubscribe();
      window.removeEventListener('resize', refresh);
      renderer?.dispose();
    };
  }, [level, look, world, painter]);
  return <canvas ref={canvas} className="win-room" aria-hidden="true" />;
}

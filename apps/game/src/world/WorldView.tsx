import { canvasPalette } from './bolt';
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { WorldState } from '@codeforge/engine';
import type { Timeline } from '@codeforge/runner';
import { interpolate } from '../play/interpolate';
import { drawTerrain, drawWorld, layoutWorld, type Palette } from './drawWorld';
const motionQuery = () => matchMedia('(prefers-reduced-motion: reduce)');
function subscribeMotion(callback: () => void) {
  const m = motionQuery();
  m.addEventListener('change', callback);
  return () => m.removeEventListener('change', callback);
}
export function WorldView({
  look,
  initial,
  timeline,
  index,
  progress,
  playing,
  finished,
  announcement,
}: {
  look?: import('@codeforge/content').Look | undefined;
  initial: WorldState;
  timeline: Timeline | null;
  index: number;
  progress: number;
  playing: boolean;
  finished: boolean;
  announcement: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0, dpr: 1 });
  const palette = useRef<Palette | null>(null);
  const terrain = useRef<HTMLCanvasElement | null>(null);
  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => motionQuery().matches,
  );
  useLayoutEffect(() => {
    const element = canvas.current!;
    palette.current = canvasPalette(element);
    function resize() {
      const rect = element.getBoundingClientRect();
      setSize((old) =>
        old.w === rect.width &&
        old.h === rect.height &&
        old.dpr === window.devicePixelRatio
          ? old
          : {
              w: rect.width,
              h: rect.height,
              dpr: window.devicePixelRatio || 1,
            },
      );
    }
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();
    let density = matchMedia(
      '(resolution: ' + window.devicePixelRatio + 'dppx)',
    );
    function changeDensity() {
      density.removeEventListener('change', changeDensity);
      resize();
      density = matchMedia('(resolution: ' + window.devicePixelRatio + 'dppx)');
      density.addEventListener('change', changeDensity);
    }
    density.addEventListener('change', changeDensity);
    return () => {
      observer.disconnect();
      density.removeEventListener('change', changeDensity);
    };
  }, []);
  useLayoutEffect(() => {
    if (!palette.current || !size.w || !size.h) return;
    const layer = document.createElement('canvas');
    layer.width = Math.round(size.w * size.dpr);
    layer.height = Math.round(size.h * size.dpr);
    const context = layer.getContext('2d');
    if (!context) return;
    drawTerrain(
      context,
      layoutWorld(
        size.w,
        size.h,
        initial.tiles[0]!.length,
        initial.tiles.length,
        size.dpr,
      ),
      initial,
      palette.current,
    );
    terrain.current = layer;
  }, [initial, size]);
  const frame = timeline?.frames[index],
    state = frame?.state ?? initial;
  useLayoutEffect(() => {
    const c = canvas.current?.getContext('2d');
    if (!c || !size.w || !terrain.current || !palette.current) return;
    const previous =
      frame?.kind === 'action'
        ? (timeline?.frames[index - 1]?.state ?? initial)
        : state;
    const t = reduced ? 1 : progress;
    const start = import.meta.env.MODE === 'benchmark' ? performance.now() : 0;
    drawWorld(
      c,
      layoutWorld(
        size.w,
        size.h,
        state.tiles[0]!.length,
        state.tiles.length,
        size.dpr,
      ),
      {
        state,
        look,
        ...interpolate(previous, state, t),
        index,
        frame,
        progress: t,
        motion: playing && !reduced,
        trail: timeline?.trail ?? [],
        colors: palette.current,
      },
      terrain.current,
    );
    if (import.meta.env.MODE === 'benchmark' && (playing || finished))
      performance.measure('world-draw', { start, end: performance.now() });
  }, [
    size,
    look,
    frame,
    timeline,
    index,
    initial,
    state,
    progress,
    playing,
    reduced,
    finished,
  ]);
  const { x, y, facing } = state.robot;
  return (
    <div
      className="world-view"
      data-tile={
        layoutWorld(
          size.w,
          size.h,
          state.tiles[0]!.length,
          state.tiles.length,
          size.dpr,
        ).tile
      }
      data-frame-index={index}
      data-frame-kind={frame?.kind}
      data-bolt={[x, y, facing].join(',')}
      data-outcome={finished ? timeline?.outcome.kind : 'pending'}
    >
      <canvas
        ref={canvas}
        width={Math.round(size.w * size.dpr)}
        height={Math.round(size.h * size.dpr)}
        role="img"
        aria-label={
          look
            ? state.carrying
              ? 'Bolt is carrying a crate.'
              : state.items.some((i) => i.x === x && i.y === y)
                ? 'Bolt is standing on an item.'
                : state.definition.goals.some(
                      (g) => 'x' in g && g.x === x && g.y === y,
                    )
                  ? 'Bolt is on the ring.'
                  : 'Bolt on the lab floor.'
            : `Bolt at column ${x}, row ${y}, facing ${facing}`
        }
      />
      <div
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {announcement}
      </div>
    </div>
  );
}

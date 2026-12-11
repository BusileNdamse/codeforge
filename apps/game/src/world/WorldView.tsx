import actionCopy from '../i18n/english/Screens.json';
import { CampaignBoard } from './CampaignBoard';
import englishCopy from '../i18n/english/WorldView.json';
import { display, message } from '../i18n/messages';
import { BlockIcon } from '../blocks/BlockIcon';
import { useContext, useMemo } from 'react';
import { RoomContext, repairDuration } from './RoomContext';
import { blinkDelay } from './expression';
import { canvasPalette } from './bolt';
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { WorldState } from '@codeforge/engine';
import type { Mistake } from '../play/mistake';
import { mistakeBounds, MistakeMarks } from '../play/MistakeMarks';
import type { Timeline } from '@codeforge/runner';
import { interpolate } from '../play/interpolate';
import {
  drawTerrain,
  drawWorld,
  layoutWorld,
  playableBounds,
  type Palette,
} from './drawWorld';
import { motionQuery, subscribeMotion, listen } from './motion';
export type WorldViewProps = {
  mistake?: Mistake | undefined;
  overviewControls?: { zoom: string; bolt?: string | undefined } | undefined;
  glitch?: boolean;
  hint?: number | undefined;
  canvasClock?: import('../play/usePlayback').CanvasClock;
  mood?: import('@codeforge/content').Mood | undefined;
  turn?: string | undefined;
  count?: number | undefined;
  look?: import('@codeforge/content').Look | undefined;
  initial: WorldState;
  timeline: Timeline | null;
  index: number;
  progress: number;
  playing: boolean;
  finished: boolean;
  announcement: string;
  view?: import('./projection').BoardView | undefined;
  mission?: import('@codeforge/content').LevelDefinition | undefined;
  footprints?: readonly import('@codeforge/runner').TrailPoint[] | undefined;
  highlight?:
    { id: number; tiles: readonly { x: number; y: number }[] } | undefined;
  picking?: boolean;
  prediction?: { x: number; y: number } | null;
  onPick?: (p: { x: number; y: number }) => void;
};
export function WorldView(props: WorldViewProps) {
  if (props.mistake) return <CoachingView {...props} picture={props.mistake} />;
  if (props.mission && props.view)
    return (
      <CampaignBoard {...props} mission={props.mission} view={props.view} />
    );
  return <FlatWorldView {...props} />;
}
function CoachingView(props: WorldViewProps & { picture: Mistake }) {
  const p = props.picture;
  const [turned, setTurned] = useState(false);
  useLayoutEffect(() => {
    if (!p.turn) return;
    const motion = motionQuery();
    let timer = 0,
      phase = 0;
    function replay() {
      window.clearTimeout(timer);
      setTurned(false);
      phase = 0;
      if (document.hidden || motion.matches) return;
      function step() {
        setTurned(++phase % 2 === 1);
        if (phase < 4) timer = window.setTimeout(step, 850);
      }
      timer = window.setTimeout(step, 850);
    }
    const stop = listen(motion, replay);
    document.addEventListener('visibilitychange', replay);
    replay();
    return () => {
      window.clearTimeout(timer);
      stop();
      document.removeEventListener('visibilitychange', replay);
    };
  }, [p]);
  const initial = useMemo(() => {
    const directions = ['N', 'E', 'S', 'W'] as const;
    const facing =
      turned && p.turn
        ? directions[
            (directions.indexOf(p.robot.facing) +
              (p.turn === 'turn_left' ? 3 : 1)) %
              4
          ]!
        : p.robot.facing;
    return {
      ...props.initial,
      robot: { ...p.robot, facing },
    };
  }, [props.initial, p, turned]);
  return (
    <FlatWorldView
      {...props}
      view="simple"
      initial={initial}
      mood={undefined}
      turn={undefined}
      highlight={undefined}
    />
  );
}
function FlatWorldView({
  mistake,
  look,
  mood,
  turn,
  count,
  initial,
  timeline,
  index,
  progress,
  playing,
  finished,
  announcement,
  view,
  highlight,
  picking = false,
  prediction,
  onPick,
}: WorldViewProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0, dpr: 1 });
  const palette = useRef<Palette | null>(null);
  const terrain = useRef<HTMLCanvasElement | null>(null);
  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => motionQuery().matches,
  );
  const visit = useContext(RoomContext),
    room = visit?.room,
    painter = visit?.painter,
    repairStart = visit?.repairStart ?? null;
  const [repairNow, frameTime] = useState(0);
  useLayoutEffect(() => {
    if (repairStart === null) return;
    let handle = 0;
    function draw(now: number) {
      frameTime(now);
      if (now - repairStart! < repairDuration(reduced))
        handle = requestAnimationFrame(draw);
    }
    handle = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(handle);
  }, [repairStart, reduced]);
  const light = visit?.lit
    ? 1
    : repairStart === null
      ? 0
      : Math.min(
          1,
          Math.max(0, (repairNow - repairStart) / repairDuration(reduced)),
        );
  const [idleTick, tick] = useState(0);
  const nextBlink = useRef({ seed: 2, at: 20 });
  useLayoutEffect(() => {
    if (!mood || playing || reduced) return;
    const timer = setInterval(() => tick((n) => n + 1), 180);
    return () => clearInterval(timer);
  }, [mood, playing, reduced]);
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
    const observer =
      typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
    if (observer) observer.observe(element);
    else window.addEventListener('resize', resize);
    resize();
    const resolution = () =>
      matchMedia(
        message(englishCopy.resolutionDevicePixelRatio, {
          devicePixelRatio: window.devicePixelRatio,
        }) + 'dppx)',
      );
    let stopDensity = listen(resolution(), changeDensity);
    function changeDensity() {
      stopDensity();
      resize();
      stopDensity = listen(resolution(), changeDensity);
    }
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      stopDensity();
    };
  }, []);
  const bounds = useMemo(
    () =>
      mistake
        ? mistakeBounds(mistake)
        : view === 'simple'
          ? playableBounds(initial.definition.map)
          : undefined,
    [view, initial.definition, mistake],
  );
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
        bounds,
      ),
      initial,
      palette.current,
      room,
    );
    terrain.current = layer;
  }, [initial, size, room, bounds]);
  const frame = mistake ? undefined : timeline?.frames[index],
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
    const blink = idleTick === nextBlink.current.at;
    if (idleTick > nextBlink.current.at)
      nextBlink.current.at =
        idleTick + Math.round(blinkDelay(++nextBlink.current.seed) / 180);
    drawWorld(
      c,
      layoutWorld(
        size.w,
        size.h,
        state.tiles[0]!.length,
        state.tiles.length,
        size.dpr,
        bounds,
      ),
      {
        state,
        painter,
        room,
        light,
        reduced,
        repairTime: reduced
          ? 0
          : repairStart !== null
            ? Math.max(0, (repairNow - repairStart) / 1000)
            : idleTick * 0.18,
        look,
        mood,
        turn,
        count,
        blink: !reduced && blink,
        idlePhase: reduced ? 0 : idleTick * 0.35,
        bob: reduced ? 0 : Math.sin(idleTick * 0.3) * 0.022,
        ...interpolate(previous, state, t),
        index,
        frame,
        progress: t,
        motion: playing && !reduced,
        trail: mistake
          ? []
          : frame?.worldNumber
            ? (timeline?.trail.filter(
                (p) =>
                  timeline.frames[p.frameIndex]?.worldNumber ===
                  frame.worldNumber,
              ) ?? [])
            : (timeline?.trail ?? []),
        colors: palette.current,
      },
      terrain.current,
    );
    if (import.meta.env.MODE === 'benchmark' && (playing || finished)) {
      const end = performance.now();
      performance.measure('world-draw', { start, end });
      if (room?.machine === 'generator' && repairStart !== null)
        performance.measure('boss-repair-draw', { start, end });
      if (
        playing &&
        !reduced &&
        frame?.kind === 'action' &&
        frame.action === 'move_forward'
      )
        performance.measure('particle-draw', { start, end });
    }
  }, [
    painter,
    mistake,
    bounds,
    size,
    room,
    light,
    repairStart,
    repairNow,
    mood,
    turn,
    count,
    idleTick,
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
  const cols = state.tiles[0]!.length,
    rows = state.tiles.length,
    layout = layoutWorld(size.w, size.h, cols, rows, size.dpr, bounds);
  const pickRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (picking)
      pickRef.current
        ?.querySelector<HTMLButtonElement>('button[data-start=true]')
        ?.focus();
  }, [picking]);

  return (
    <div
      className="world-view"
      style={{ '--grid-height': rows * 40 + 'px' } as React.CSSProperties}
      data-machine={room?.machine}
      data-light={room ? (light >= 1 ? 'lit' : 'dim') : undefined}
      data-repair={
        repairStart !== null ? (reduced ? 'crossfade' : 'animating') : undefined
      }
      data-turn-preview={turn}
      data-view={view}
      data-tile={layout.tile}
      data-batteries={state.batteriesCollected}
      data-carrying={!!state.carrying}
      data-frame-index={index}
      data-frame-kind={frame?.kind}
      data-bolt={[x, y, facing].join(',')}
      data-outcome={finished ? timeline?.outcome.kind : 'pending'}
    >
      {picking && (
        <div
          className="pick-grid"
          role="group"
          aria-label={message(englishCopy.chooseAStoppingTile)}
          ref={pickRef}
          style={{
            left: layout.ox,
            top: layout.oy,
            width: layout.tile * cols,
            height: layout.tile * rows,
            gridTemplateColumns: 'repeat(' + cols + ',1fr)',
          }}
        >
          {Array.from({ length: cols * rows }, (_, i) => {
            const col = i % cols,
              row = Math.floor(i / cols);
            return (
              <button
                key={i}
                data-start={col === x && row === y}
                title={message(englishCopy.columnColRowRow, {
                  col: col,
                  row: row,
                })}
                onClick={() => onPick?.({ x: col, y: row })}
                onKeyDown={(e) => {
                  const dx =
                      e.key === 'ArrowLeft'
                        ? -1
                        : e.key === 'ArrowRight'
                          ? 1
                          : 0,
                    dy =
                      e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
                  if (!dx && !dy) return;
                  e.preventDefault();
                  e.stopPropagation();
                  const n =
                    Math.min(rows - 1, Math.max(0, row + dy)) * cols +
                    Math.min(cols - 1, Math.max(0, col + dx));
                  pickRef.current?.querySelectorAll('button')[n]?.focus();
                }}
              >
                {' '}
                <small>{message(actionCopy.cell, { x: col, y: row })}</small>
              </button>
            );
          })}
        </div>
      )}
      {highlight?.tiles.map(({ x, y }) => (
        <span
          aria-hidden="true"
          className="target-pulse"
          key={highlight.id + '-' + x + '-' + y}
          style={{
            left: layout.ox + x * layout.tile,
            top: layout.oy + y * layout.tile,
            width: layout.tile,
            height: layout.tile,
          }}
        />
      ))}
      {prediction && (
        <span
          className="predicted-tile"
          aria-label={message(englishCopy.predictionColumnXRowY, {
            x: prediction.x,
            y: prediction.y,
          })}
          style={{
            left: layout.ox + prediction.x * layout.tile,
            top: layout.oy + prediction.y * layout.tile,
            width: layout.tile,
            height: layout.tile,
          }}
        >
          <BlockIcon name="target" />
        </span>
      )}
      <canvas
        ref={canvas}
        width={Math.round(size.w * size.dpr)}
        height={Math.round(size.h * size.dpr)}
        role="img"
        aria-label={
          look
            ? state.carrying
              ? message(englishCopy.robotIsCarryingACrate)
              : state.items.some((i) => i.x === x && i.y === y)
                ? message(englishCopy.robotIsStandingOnAnItem)
                : state.definition.goals.some(
                      (g) => 'x' in g && g.x === x && g.y === y,
                    )
                  ? message(englishCopy.robotIsOnTheRing)
                  : message(englishCopy.robotOnTheLabFloor)
            : display(
                message(englishCopy.robotAtColumnXRowYFacingFacing, {
                  x: x,
                  y: y,
                  facing: facing,
                }),
              )
        }
      />
      {mistake && (
        <MistakeMarks picture={mistake} layout={layout} facing={facing} />
      )}
      <div
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {display(announcement)}
      </div>
    </div>
  );
}

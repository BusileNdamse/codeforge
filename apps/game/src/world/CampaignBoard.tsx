import { centered, lookToward, newReaction, type Gesture } from './personality';
import { chirp } from '../audio/audio';
import play from '../i18n/english/Play.json';
import actionCopy from '../i18n/english/Screens.json';
import {
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import type { LevelDefinition } from '@codeforge/content';
import type { Position } from '@codeforge/engine';
import type { TrailPoint } from '@codeforge/runner';
import { prepare, simulate } from '@codeforge/runner';
import type { WorldViewProps } from './WorldView';
import { RoomContext, repairDuration } from './RoomContext';
import { ToyBoard, type ToyFrame } from './ToyBoard';
import { Gremlin } from '../adventure/Glitch';
import { nextRoute } from '../play/route';
import {
  tileRise,
  screenX,
  screenY,
  morphDuration,
  type BoardView,
} from './projection';
import { message, display } from '../i18n/messages';
import copy from '../i18n/english/WorldView.json';
import { BlockIcon } from '../blocks/BlockIcon';
import { subscribeMotion, motionQuery } from './motion';

const emptyTrail: readonly TrailPoint[] = [];
const easing = (n: number) => n * n * (3 - 2 * n);
function patternStops(
  level: LevelDefinition,
  definition: WorldViewProps['initial']['definition'],
) {
  if (!level.pattern) return [];
  const { count } = level.pattern;
  const ref = prepare(level.referenceSolution, {
    unlockedCommands: level.commands,
    features: level.features,
  });
  if (!ref.ok) return [];
  const run = simulate(ref, definition);
  const chunks = new Map<number, Position[]>();
  let previous: Position = definition.robot;
  for (const frame of run.frames) {
    if (frame.kind !== 'action') continue;
    const point = frame.state.robot,
      loop = frame.loops.find((l) => l.total === count);
    if (loop) {
      const trace = chunks.get(loop.index) ?? [previous];
      if (point.x !== previous.x || point.y !== previous.y) trace.push(point);
      chunks.set(loop.index, trace);
    }
    previous = point;
  }
  return Array.from(chunks, ([number, path]) => ({
    number,
    path,
    ...path[path.length - 1]!,
  }));
}
export function CampaignBoard(
  props: WorldViewProps & { mission: LevelDefinition; view: BoardView },
) {
  const {
    mission,
    canvasClock,
    initial,
    timeline,
    index,
    finished,
    view,
    highlight,
    picking,
    prediction,
    onPick,
    announcement,
    look,
  } = props;
  const root = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    overlays = useRef<HTMLDivElement>(null);
  const visit = useContext(RoomContext);
  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => motionQuery().matches,
  );
  const hintGrid = useRef<HTMLDivElement>(null);
  const frame = timeline?.frames[index],
    state = frame?.state ?? initial;
  const worldNumber = frame?.worldNumber;
  const trail = useMemo(
    () =>
      worldNumber && timeline
        ? timeline.trail.filter(
            (p) => timeline.frames[p.frameIndex]?.worldNumber === worldNumber,
          )
        : (timeline?.trail ?? props.footprints ?? emptyTrail),
    [worldNumber, timeline, props.footprints],
  );
  const marks = useMemo(
    () => patternStops(mission, initial.definition),
    [mission, initial.definition],
  );
  const route = useMemo(() => nextRoute(state), [state]);
  const guide = props.hint === 1 ? route.path : undefined;
  const iteration =
    frame?.loops.find((l) => l.total === mission.pattern?.count)?.index ?? 1;
  const chunk =
    props.hint === 1 ? marks.find((m) => m.number === iteration) : undefined;
  const ghost = useMemo(() => {
    if (props.hint !== 2) return [];
    const prog = prepare(mission.referenceSolution, {
      unlockedCommands: mission.commands,
      features: mission.features,
    });
    return prog.ok
      ? [
          initial.definition.robot,
          ...simulate(prog, state.definition)
            .frames.filter((f) => f.kind === 'action')
            .slice(0, 3)
            .map((f) => f.state.robot),
        ]
      : [];
  }, [props.hint, mission, initial.definition, state.definition]);
  const lamps = useMemo(() => {
    const lit = [];
    for (let i = 0; timeline && i <= index; i++) {
      const f = timeline.frames[i];
      if (
        f?.worldNumber === worldNumber &&
        f?.kind === 'action' &&
        f.events.some((e) => e.type === 'goal_met')
      )
        lit.push(f.state.robot);
    }
    return lit;
  }, [timeline, index, worldNumber]);
  const latest = useRef({
    props,
    visit,
    reduced,
    trail,
    route,
    guide,
    chunk,
    ghost,
    lamps,
  });
  const reaction = useRef<{ at: number; gesture: Gesture } | undefined>(
    undefined,
  );
  const gaze = useRef<Position>(centered);
  const repaint = useRef<(() => void) | null>(null);
  function hello() {
    const at = performance.now();
    if (reaction.current && at - reaction.current.at < 1150) return;
    const gesture = newReaction();
    reaction.current = { at, gesture };
    chirp(
      gesture === 'spin' ? 'dizzy' : gesture === 'bounce' ? 'excited' : 'happy',
    );
    repaint.current?.();
  }
  useLayoutEffect(() => {
    latest.current = {
      props,
      visit,
      reduced,
      trail,
      route,
      guide,
      chunk,
      ghost,
      lamps,
    };
    repaint.current?.();
  }, [props, visit, reduced, trail, route, guide, chunk, ghost, lamps]);
  useLayoutEffect(() => {
    const host = root.current!,
      el = canvas.current!,
      layer = overlays.current!,
      c = el.getContext('2d');
    if (!c) return;
    let renderer: ToyBoard | undefined,
      w = 0,
      h = 0,
      dpr = 1,
      raf = 0,
      timer = 0;
    let target = latest.current.props.view === 'toy' ? 1 : 0,
      mix = target,
      from = target,
      start = 0,
      entryStart = performance.now(),
      fallStart = -1,
      winStart = -1;
    let ghostAt = -1,
      lastMatrix = '';
    let lastMix = -1,
      lastEntry = -1,
      disposed = false;
    const scene: ToyFrame = {
      state: initial,
      previous: initial,
      frame: undefined,
      progress: 1,
      index: 0,
      trail: emptyTrail,
      light: 0,
      time: 0,
      reduced: false,
      playing: false,
      mood: undefined,
      turn: undefined,
      fallAge: 0,
      look: undefined,
    };
    const labels = layer.querySelectorAll<HTMLElement>('[data-chunk]');
    function stop() {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      raf = timer = 0;
    }
    function next() {
      if (!raf) raf = requestAnimationFrame(paint);
    }
    function paint() {
      stop();
      if (disposed || document.hidden || !renderer || !c) return;
      const info = latest.current,
        p = info.props,
        now = performance.now(),
        quiet = info.reduced;
      const desired = p.view === 'toy' ? 1 : 0;
      if (target !== desired) {
        from = mix;
        start = now;
        target = desired;
        entryStart = -Infinity;
      }
      const elapsed = quiet ? 1 : Math.min(1, (now - start) / morphDuration);
      mix = from + (target - from) * easing(elapsed);
      const entry =
        quiet || target === 0
          ? 0
          : 1 - easing(Math.min(1, (now - entryStart) / 950));
      const f = p.timeline?.frames[p.index],
        current = f?.state ?? p.initial;
      if (current.failure === 'fell_in_hole') {
        if (fallStart < 0) fallStart = now;
      } else fallStart = -1;
      if (current.status === 'success') {
        if (winStart < 0) winStart = now;
      } else winStart = -1;
      const repair = info.visit?.repairStart;
      scene.state = current;
      scene.previous =
        f?.kind === 'action'
          ? (p.timeline?.frames[p.index - 1]?.state ?? p.initial)
          : current;
      scene.progress = canvasClock?.progress ?? p.progress;
      scene.index = p.timeline ? p.index : Infinity;
      scene.trail = info.trail;
      scene.light = info.visit?.lit
        ? 1
        : repair != null
          ? Math.min(1, Math.max(0, (now - repair) / repairDuration(quiet)))
          : 0;
      scene.turn = p.turn;
      scene.time = quiet ? 1000 : now;
      scene.reduced = quiet;
      scene.playing = p.playing;
      scene.frame = f;
      scene.mood = p.mood;
      scene.look = p.look;
      scene.gesture =
        !quiet && reaction.current && now - reaction.current.at < 880
          ? reaction.current
          : undefined;
      scene.gaze = quiet ? centered : gaze.current;
      scene.fallAge = fallStart < 0 ? 0 : now - fallStart;
      scene.target = info.route.target;
      scene.guide = info.guide;
      scene.chunk = info.chunk?.path;
      scene.lamps = info.lamps;
      if (info.ghost.length > 1 && ghostAt < 0) ghostAt = now;
      if (!info.ghost.length) ghostAt = -1;
      const phase = ghostAt < 0 ? Infinity : (now - ghostAt) / 650;
      scene.ghost = undefined;
      if (phase < info.ghost.length) {
        const n = Math.min(info.ghost.length - 2, Math.floor(phase)),
          a = info.ghost[n]!,
          b = info.ghost[n + 1]!,
          t = quiet ? 1 : Math.min(1, phase - n);
        scene.ghost = {
          x: a.x + (b.x - a.x) * t,
          y: a.y + (b.y - a.y) * t,
          facing: b.facing,
        };
      }
      renderer.paint(c, scene, mix, entry);
      if (import.meta.env.MODE === 'benchmark') {
        const end = performance.now();
        performance.measure('world-draw', { start: now, end });
        if (repair != null)
          performance.measure('boss-repair-draw', { start: now, end });
        if (scene.frame?.kind === 'action' && scene.frame.events.length)
          performance.measure('particle-draw', { start: now, end });
      }
      const cam = renderer.camera;
      const matrix = `matrix(${cam.a / 48},${cam.b / 48},${cam.c / 48},${cam.d / 48},${cam.x},${cam.y})`;
      if (
        lastMix !== mix ||
        lastEntry !== entry ||
        matrix !== lastMatrix ||
        p.highlight ||
        p.prediction
      ) {
        lastMatrix = matrix;
        lastMix = mix;
        lastEntry = entry;
        layer.style.setProperty('--board-matrix', matrix);
        for (const label of labels) {
          const x = Number(label.dataset.x) + 0.23,
            y = Number(label.dataset.y) + 0.23;
          label.style.left = screenX(cam, x, y) + 'px';
          label.style.top =
            screenY(cam, x, y) -
            tileRise(
              current.definition.heights?.[Math.floor(y)]?.[Math.floor(x)] ?? 0,
              cam,
              mix,
            ) +
            'px';
        }
        const determinant = cam.a * cam.d - cam.b * cam.c;
        for (const marker of layer.querySelectorAll<HTMLElement>(
          '[data-height]',
        )) {
          const rise = tileRise(Number(marker.dataset.height), cam, mix);
          marker.style.transform = `translate(${(48 * cam.c * rise) / determinant}px,${(-48 * cam.a * rise) / determinant}px)`;
        }
        host.dataset.blend = String(mix);
        host.dataset.tile = String(cam.a - cam.c);
      }
      const light = scene.light >= 1 ? 'lit' : 'dim';
      if (host.dataset.light !== light) host.dataset.light = light;
      if (p.playing && canvasClock) return; // Playback already supplies the next frame.
      if (
        scene.gesture ||
        scene.ghost ||
        mix !== target ||
        entry > 0 ||
        (repair != null && scene.light < 1) ||
        (winStart >= 0 && now - winStart < 850 && !quiet) ||
        (fallStart >= 0 && scene.fallAge < 600 && !quiet)
      )
        next();
      else if (!p.playing && !quiet && !p.finished && !p.timeline)
        timer = window.setTimeout(next, 140);
    }
    function resize() {
      const rect = el.getBoundingClientRect(),
        // Keep offscreen composites close to a phone-sized raster on high-DPI devices.
        // The overlay, controls and all text retain native device resolution.
        density = Math.min(
          window.devicePixelRatio || 1,
          2,
          Math.max(1, Math.sqrt(125000 / (rect.width * rect.height))),
        );
      if (
        !rect.width ||
        !rect.height ||
        (rect.width === w && rect.height === h && dpr === density)
      )
        return;
      w = rect.width;
      h = rect.height;
      dpr = density;
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      // A taller running board still uses the same room artwork and Bolt poses.
      if (renderer) renderer.resize(w, h, dpr, c!);
      else
        renderer = new ToyBoard(
          w,
          h,
          dpr,
          initial,
          mission.region,
          c!,
          mission.room,
          latest.current.visit?.painter,
        );
      host.dataset.fittedTile = String(renderer.iso.a - renderer.iso.c);
      lastMix = -1;
      paint();
    }
    repaint.current = paint;
    const unsubscribe = canvasClock?.subscribe(paint);
    resize();
    const observer =
      typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
    observer?.observe(el);
    window.addEventListener('resize', resize);
    const watch = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      if (!renderer) return;
      const camera = renderer.camera,
        { props: p } = latest.current;
      const robot = (p.timeline?.frames[p.index]?.state ?? p.initial).robot;
      const dx =
        e.clientX - rect.left - screenX(camera, robot.x + 0.5, robot.y + 0.5);
      const dy =
        e.clientY - rect.top - screenY(camera, robot.x + 0.5, robot.y + 0.5);
      const eyes = lookToward(dx, dy, Math.max(12, camera.a - camera.c));
      gaze.current = { x: Math.round(eyes.x), y: Math.round(eyes.y) };
    };
    document.addEventListener('pointerdown', watch, { passive: true });
    document.addEventListener('visibilitychange', paint);
    return () => {
      disposed = true;
      renderer?.dispose();
      stop();
      repaint.current = null;
      unsubscribe?.();
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('pointerdown', watch);
      document.removeEventListener('visibilitychange', paint);
    };
  }, [initial, mission.region, mission.room, marks, canvasClock]);
  useLayoutEffect(() => {
    if (picking)
      hintGrid.current
        ?.querySelector<HTMLButtonElement>('[data-start=true]')
        ?.focus();
  }, [picking]);
  const { x, y, facing } = state.robot,
    rows = state.tiles.length,
    cols = state.tiles[0]!.length;
  const style = (x: number, y: number): CSSProperties => ({
    left: x * 48,
    top: y * 48,
    width: 48,
    height: 48,
  });
  const moveFocus = (
    e: KeyboardEvent<HTMLButtonElement>,
    x: number,
    y: number,
  ) => {
    const dx = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0,
      dy = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
    if (!dx && !dy) return;
    e.preventDefault();
    e.stopPropagation();
    const buttons = e.currentTarget.parentElement?.querySelectorAll('button');
    const nextIndex =
      Math.min(rows - 1, Math.max(0, y + dy)) * cols +
      Math.min(cols - 1, Math.max(0, x + dx));
    buttons?.[nextIndex]?.focus();
  };
  return (
    <div
      ref={root}
      className="world-view toy-surface"
      data-machine={visit?.room.machine}
      data-light={visit?.lit ? 'lit' : 'dim'}
      data-footprints={trail.length}
      data-hint={props.hint}
      data-guide={guide?.map((p) => p.x + ',' + p.y).join(' ')}
      data-view={view}
      data-turn-preview={props.turn}
      data-repair={
        visit?.repairStart != null
          ? reduced
            ? 'crossfade'
            : 'animating'
          : undefined
      }
      data-frame-index={index}
      data-frame-kind={frame?.kind}
      data-action={frame?.kind === 'action' ? frame.action : undefined}
      data-failure={state.failure}
      data-bolt={[x, y, facing].join(',')}
      data-batteries={state.batteriesCollected}
      data-carrying={!!state.carrying}
      data-outcome={finished ? timeline?.outcome.kind : 'pending'}
    >
      <canvas
        ref={canvas}
        role="img"
        aria-label={
          look
            ? message(
                state.carrying
                  ? copy.robotIsCarryingACrate
                  : state.items.some((i) => i.x === x && i.y === y)
                    ? copy.robotIsStandingOnAnItem
                    : state.definition.goals.some(
                          (g) => 'x' in g && g.x === x && g.y === y,
                        )
                      ? copy.robotIsOnTheRing
                      : copy.robotOnTheLabFloor,
              )
            : display(
                message(copy.robotAtColumnXRowYFacingFacing, { x, y, facing }),
              )
        }
      />
      {props.overviewControls && (
        <label
          className="tap-board"
          htmlFor={props.overviewControls.zoom}
          aria-label={message(play.enlargeBoard)}
          aria-hidden="true"
        />
      )}
      {props.glitch && (
        <span
          className="edge-glitch"
          data-escaping={
            !!mission.boss &&
            state.status === 'success' &&
            (!mission.variants || worldNumber === mission.variants.length)
          }
          aria-hidden="true"
        >
          <Gremlin />
        </span>
      )}
      <div className="board-overlays" ref={overlays}>
        <div className="projected-grid">
          {!picking && !props.playing && (
            <label
              className="tap-bolt"
              onClick={hello}
              aria-label={message(play.bolt)}
              aria-hidden="true"
              htmlFor={props.overviewControls?.bolt}
              data-height={state.definition.heights?.[y]?.[x]}
              style={style(x, y)}
            />
          )}
          {picking && (
            <div
              ref={hintGrid}
              className="pick-grid"
              role="group"
              aria-label={message(copy.chooseAStoppingTile)}
              style={{
                width: cols * 48,
                height: rows * 48,
                gridTemplateColumns: `repeat(${cols},48px)`,
              }}
            >
              {state.tiles.flatMap((row, ry) =>
                [...row].map((_, cx) => (
                  <button
                    key={cx + ',' + ry}
                    data-start={x === cx && y === ry}
                    title={message(copy.columnColRowRow, {
                      col: cx,
                      row: ry,
                    })}
                    onClick={() => onPick?.({ x: cx, y: ry })}
                    onKeyDown={(e) => moveFocus(e, cx, ry)}
                  >
                    {' '}
                    <small>{message(actionCopy.cell, { x: cx, y: ry })}</small>
                  </button>
                )),
              )}
            </div>
          )}
          {highlight?.tiles.map((p) => (
            <span
              aria-hidden="true"
              data-height={state.definition.heights?.[p.y]?.[p.x]}
              className="target-pulse"
              key={highlight.id + '-' + p.x + '-' + p.y}
              style={style(p.x, p.y)}
            />
          ))}
          {prediction && (
            <span
              data-height={
                state.definition.heights?.[prediction.y]?.[prediction.x]
              }
              className="predicted-tile"
              aria-label={message(copy.predictionColumnXRowY, {
                x: prediction.x,
                y: prediction.y,
              })}
              style={style(prediction.x, prediction.y)}
            >
              <BlockIcon name="target" />
            </span>
          )}
        </div>
        {marks.map((p) => (
          <span
            aria-hidden="true"
            key={p.number}
            className="chunk-number"
            data-active={
              chunk === p || frame?.loops.some((l) => l.index === p.number)
            }
            data-chunk={p.number}
            data-x={p.x}
            data-y={p.y}
          >
            {p.number}
          </span>
        ))}
      </div>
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

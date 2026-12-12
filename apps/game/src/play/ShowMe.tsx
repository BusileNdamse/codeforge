import { MadeBadge } from '../blocks/Workbench';
import { afterReading, read, skipReading } from '../audio/narration';
import { duckMusic } from '../audio/audio';
import { useEffect, useRef } from 'react';
import type { LevelDefinition, Look } from '@codeforge/content';
import { demoFor, demos, demoScenes } from './demos';
import { ToyBoard } from '../world/ToyBoard';
import { motionQuery } from '../world/motion';
import { message } from '../i18n/messages';
import copy from '../i18n/english/Play.json';
import { BlockIcon } from '../blocks/BlockIcon';

export function ShowMe({
  level,
  look,
  done,
  mode,
}: {
  level: LevelDefinition;
  look?: Look | undefined;
  done: () => void;
  mode: 'manual' | 'auto';
}) {
  const id = demoFor(level),
    demo = demos[id];
  const canvas = useRef<HTMLCanvasElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    finish = useRef(done);
  useEffect(() => {
    finish.current = done;
  }, [done]);
  useEffect(() => {
    const modal = dialog.current!,
      el = canvas.current!,
      ctx = el.getContext('2d');
    const focus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    if (typeof modal.showModal === 'function') modal.showModal();
    else modal.open = true;
    modal.querySelector('button')?.focus();
    const motion = motionQuery();
    const scenes = demoScenes(id),
      duration = 7200,
      expected = duration / scenes.length;
    let raf = 0,
      elapsed = 0,
      last = performance.now(),
      which = -1,
      renderer: ToyBoard | undefined;
    let cancelAdvance: (() => void) | undefined;
    read(message(demo.line), duckMusic);
    function tick(now: number) {
      if (document.hidden) {
        last = now;
        raf = requestAnimationFrame(tick);
        return;
      }
      elapsed += Math.max(0, now - last);
      last = now;
      const finished = elapsed >= duration;
      elapsed = Math.min(duration - 0.001, elapsed);
      const i = Math.floor(elapsed / expected),
        scene = scenes[i]!,
        w = el.clientWidth,
        h = el.clientHeight;
      if (!w || !h || !ctx) {
        raf = requestAnimationFrame(tick);
        return;
      }
      if (i !== which || w !== el.width || h !== el.height) {
        el.width = w;
        el.height = h;
        renderer?.dispose();
        renderer = new ToyBoard(w, h, 1, scene.initial, level.region, ctx);
        which = i;
      }
      const fraction = (elapsed % expected) / expected;
      if (id === 'notebook')
        modal.dataset.assembling =
          fraction < 0.14
            ? 'name'
            : fraction < 0.26
              ? 'move'
              : fraction < 0.36
                ? 'wave'
                : 'use';
      const step = Math.max(
        0,
        Math.min(
          scene.frames.length - 0.0001,
          (id === 'notebook'
            ? (fraction - 0.36) / 0.6
            : fraction * 1.25 - 0.12) * scene.frames.length,
        ),
      );
      const index = Math.floor(step),
        f = scene.frames[index]!,
        previous = scene.frames[index - 1]?.state ?? scene.initial;
      const quiet = motion.matches;
      renderer!.paint(
        ctx,
        {
          state: f.state,
          previous,
          frame: f,
          index,
          progress: step - index,
          time: quiet ? 1000 : now,
          playing: false,
          reduced: quiet,
          trail: [],
          light: 0,
          turn: undefined,
          mood: f.kind === 'query' ? 'curious' : undefined,
          look,
          fallAge: 0,
        },
        1,
        0,
      );
      const chunk = String(f.calls?.[0]?.visit ?? f.loops[0]?.index ?? 0),
        number = String(i + 1),
        eye = String(f.kind === 'query');
      if (modal.dataset.chunk !== chunk) modal.dataset.chunk = chunk;
      if (modal.dataset.world !== number) modal.dataset.world = number;
      if (modal.dataset.eye !== eye) modal.dataset.eye = eye;
      if (finished) cancelAdvance = afterReading(() => finish.current());
      else raf = requestAnimationFrame(tick);
    }
    const visible = () => {
      last = performance.now();
    };
    document.addEventListener('visibilitychange', visible);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAdvance?.();
      cancelAnimationFrame(raf);
      renderer?.dispose();
      document.removeEventListener('visibilitychange', visible);
      if (modal.open && modal.close) modal.close();
      focus?.focus({ preventScroll: true });
    };
  }, [id, level, look, demo.line]);
  return (
    <dialog
      className="show-me"
      ref={dialog}
      data-demo={id}
      data-mode={mode}
      aria-labelledby="demo-title"
      onCancel={(e) => {
        e.preventDefault();
        skipReading(done);
      }}
    >
      <h2 id="demo-title">{message(copy.demo)}</h2>
      <canvas ref={canvas} role="img" aria-label={message(demo.line)} />
      <p>
        {id === 'branch' && <BlockIcon name="eye" />}
        {message(demo.line)}
      </p>
      {(['twoBlocks', 'decisionBlock', 'numberBlock'] as string[]).includes(
        id,
      ) && (
        <div className="demo-notebook">
          <MadeBadge
            name={
              id === 'twoBlocks'
                ? 'roll'
                : id === 'numberBlock'
                  ? 'glide'
                  : 'look'
            }
          />
          <code>
            {id === 'twoBlocks'
              ? 'roll() + bend()'
              : id === 'numberBlock'
                ? 'glide(2)'
                : 'look()'}
          </code>
          <BlockIcon
            name={
              id === 'decisionBlock'
                ? 'eye'
                : id === 'numberBlock'
                  ? 'repeat'
                  : 'turn_right'
            }
          />
        </div>
      )}
      {id === 'notebook' && (
        <div className="demo-notebook">
          <code>
            <MadeBadge name="hop" /> hop
          </code>{' '}
          ={' '}
          <span data-demo-part="move">
            <BlockIcon name="move" />
          </span>
          <span data-demo-part="wave">
            <BlockIcon name="wave" />
          </span>
        </div>
      )}
      {(id === 'repeat' || id === 'branch' || id === 'notebook') && (
        <div className="demo-numbers">
          {(id === 'repeat' ? [1, 2, 3] : [1, 2]).map((n) => (
            <b key={n} data-n={n}>
              {n}
            </b>
          ))}
        </div>
      )}
      <button data-skip-demo="" onClick={() => skipReading(done)}>
        {message(copy.skipDemo)}
      </button>
    </dialog>
  );
}

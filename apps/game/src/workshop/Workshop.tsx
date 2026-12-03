import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { message, type LangError } from '@codeforge/lang';
import {
  COMMANDS,
  prepare,
  simulate,
  explain,
  feedbackText,
  type PrepareOptions,
  type Timeline,
} from '@codeforge/runner';
import { speeds, type Control, type Speed } from '../play/playback';
import { usePlayback } from '../play/usePlayback';
import { WorldView } from '../world/WorldView';
import { CodePanel, type Note } from './CodePanel';
import { levels } from './worlds';
import './workshop.css';

const unlocks: PrepareOptions = {
  unlockedCommands: COMMANDS.map((c) => c.name),
  features: ['for', 'while', 'if', 'def', 'variables', 'arithmetic', 'boolean'],
};
const noNotes: Note[] = [];
const direction = { N: 'north', E: 'east', S: 'south', W: 'west' };
// Temporary text Workshop for Steps 4–5. The Step 6 editor replaces this screen.
export default function Workshop({ onBack }: { onBack: () => void }) {
  const [choice, choose] = useState(0),
    level = levels[choice]!;
  const [source, setSource] = useState(level.source);
  const [timeline, setTimeline] = useState<Timeline | null>(null);
  const [errors, setErrors] = useState<LangError[]>([]);
  const { state, progress, send } = usePlayback(timeline);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const finished = state.status === 'finished',
    playing = state.status === 'playing';
  const frame = timeline?.frames[state.frameIndex],
    world = frame?.state ?? level.initial;
  const feedback = useMemo(
    () => (timeline ? explain(timeline.outcome, level.definition) : []),
    [timeline, level],
  );
  const notes = useMemo(() => {
    if (errors.length)
      return errors.map((e) => ({ span: e.span, text: message(e) }));
    if (finished || world.failure)
      return feedback.flatMap((f) =>
        f.span ? [{ span: f.span, text: feedbackText(f) }] : [],
      );
    return noNotes;
  }, [errors, finished, world.failure, feedback]);
  const edit = useCallback(
    (value: string) => {
      setSource(value);
      setTimeline(null);
      setErrors([]);
      send({ type: 'RESET' });
    },
    [send],
  );
  function select(index: number) {
    choose(index);
    edit(levels[index]!.source);
  }
  const control = useCallback(
    (action: Control) => {
      let run = timeline;
      if (!run && (action.type === 'PLAY' || action.type === 'STEP_FORWARD')) {
        const result = prepare(source, unlocks);
        if (!result.ok) {
          setErrors(result.errors.slice(0, 1));
          return;
        }
        run = simulate(result, level.definition);
        setTimeline(run);
      }
      send(action, run);
    },
    [timeline, source, level, send],
  );
  useEffect(() => {
    function key(e: KeyboardEvent) {
      const target = e.target;
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        !(target instanceof HTMLElement) ||
        target.closest('textarea,input,select,[contenteditable=true]')
      )
        return;
      const commands: Record<
        string,
        'PLAY' | 'PAUSE' | 'STEP_FORWARD' | 'STEP_BACK' | 'RESET'
      > = {
        ' ': playing ? 'PAUSE' : 'PLAY',
        ArrowRight: 'STEP_FORWARD',
        ArrowLeft: 'STEP_BACK',
        Home: 'RESET',
      };
      const command = commands[e.key];
      if (!command) return;
      if (
        e.key === ' ' &&
        target.closest('button') &&
        !target.closest('[data-transport]')
      )
        return;
      e.preventDefault();
      if (e.repeat && e.key === ' ') return;
      control({ type: command });
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [control, playing]);
  const { x, y, facing } = world.robot;
  const position = `Column ${x}, row ${y}, facing ${direction[facing]}.`;
  const announcement = finished
    ? feedback.map(feedbackText).join(' ')
    : errors.length
      ? notes.map((n) => 'Line ' + n.span.line + '. ' + n.text).join(' ')
      : state.status === 'paused'
        ? `Line ${frame?.span?.line ?? 1}. ${position}`
        : '';
  const last = (timeline?.frames.length ?? 1) - 1;
  return (
    <main className="workshop">
      <div className="work-bar">
        <div className="bar-inner">
          <strong>
            <span aria-hidden="true" className="brand-icon">
              ϟ
            </span>{' '}
            CodeForge
          </strong>
          <button onClick={onBack}>
            <span aria-hidden="true">←</span> Levels
          </button>
        </div>
      </div>
      <div className="work-body">
        <header className="work-heading">
          <div>
            <h1 ref={heading} tabIndex={-1}>
              Workshop
            </h1>
            <p>{level.goal}</p>
          </div>
          <label className="picker">
            <span>
              <span aria-hidden="true">▦ </span>Practice world
            </span>
            <select
              value={choice}
              onChange={(e) => select(Number(e.target.value))}
            >
              {levels.map((l, i) => (
                <option key={l.name} value={i}>
                  {l.name}
                </option>
              ))}
            </select>
          </label>
        </header>
        <div className="work-grid">
          <section className="work-card board" aria-labelledby="world-name">
            <div className="card-head">
              <h2 id="world-name">
                <span aria-hidden="true">▦</span> {level.name}
              </h2>
              <span className="meta">
                {world.tiles[0]?.length} × {world.tiles.length}
              </span>
            </div>
            <WorldView
              initial={level.initial}
              timeline={timeline}
              index={state.frameIndex}
              progress={progress}
              playing={playing}
              finished={finished}
              announcement={announcement}
            />
            {finished && (
              <section className="feedback" aria-label="Run feedback">
                <span aria-hidden="true">
                  {timeline?.outcome.kind === 'success' ? '✓' : '!'}
                </span>
                <div>
                  {feedback.map((f, i) => (
                    <p key={i}>{feedbackText(f)}</p>
                  ))}
                </div>
              </section>
            )}
            <div className="board-foot">
              <span>
                <b aria-hidden="true">⌖</b> ({x}, {y}) · {direction[facing]}
              </span>
              <span>
                {world.actionsUsed}{' '}
                {world.actionsUsed === 1 ? 'action' : 'actions'}
              </span>
            </div>
          </section>
          <CodePanel
            source={source}
            change={edit}
            playing={playing}
            span={frame?.span}
            notes={notes}
          />
        </div>
        <section className="work-card transport" aria-label="Playback controls">
          <div className="transport-row">
            <button
              className="primary"
              data-transport
              onClick={() => control({ type: 'PLAY' })}
              disabled={playing}
            >
              <span aria-hidden="true">▶</span>{' '}
              {finished ? 'Replay' : timeline ? 'Play' : 'Run'}
            </button>
            <button
              data-transport
              onClick={() => control({ type: 'PAUSE' })}
              disabled={!playing}
            >
              <span aria-hidden="true">Ⅱ</span> Pause
            </button>
            <button
              onClick={() => control({ type: 'STEP_BACK' })}
              disabled={!state.frameIndex}
            >
              <span aria-hidden="true">◂</span> Step back
            </button>
            <button
              onClick={() => control({ type: 'STEP_FORWARD' })}
              disabled={finished}
            >
              <span aria-hidden="true">▸</span> Step forward
            </button>
            <button
              onClick={() => control({ type: 'RESET' })}
              disabled={!timeline}
            >
              <span aria-hidden="true">↺</span> Reset
            </button>
            <label className="speed">
              <span>ϟ Speed</span>
              <select
                aria-label="Playback speed"
                value={state.speed}
                onChange={(e) =>
                  send({
                    type: 'SET_SPEED',
                    speed: Number(e.target.value) as Speed,
                  })
                }
              >
                {speeds.map((v) => (
                  <option key={v} value={v}>
                    {v === 0.5 ? '½' : v}×
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="scrub">
            <span>↔ Timeline</span>
            <input
              type="range"
              aria-label="Timeline"
              min={0}
              max={last}
              value={state.frameIndex}
              disabled={!timeline}
              onChange={(e) =>
                control({ type: 'SEEK', index: Number(e.target.value) })
              }
            />
            <span className="meta">
              {state.frameIndex} / {last}
            </span>
          </label>
        </section>
      </div>
    </main>
  );
}

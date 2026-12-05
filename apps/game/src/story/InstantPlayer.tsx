import { Goals, MissingGoal, CompletedSaveRetry } from '../play/GoalChecklist';
import { missingGoal } from '../play/goals';
import englishCopy from '../i18n/english/InstantPlayer.json';
import { display, message, presentation } from '../i18n/messages';
import { useLayoutEffect } from 'react';
import { planRunning } from '../audio/narration';
import { PointHand } from '../story/PointHand';

import { useEffect, useRef, useState } from 'react';
import { applyAction, createWorld, checkGoals } from '@codeforge/engine';
import { COMMANDS, type Timeline } from '@codeforge/runner';
import {
  en,
  lessons,
  reactions,
  clues,
  prompts,
  type LevelDefinition,
  type Look,
  type Rewards,
} from '@codeforge/content';
import { WorldView } from '../world/WorldView';
import { BlockIcon } from '../blocks/BlockIcon';
import { SpeechBubble } from './SpeechBubble';
import { usePlayback } from '../play/usePlayback';
import { sound } from '../audio/audio';
import { actionError } from '../lib/actionError';
import type { Submission } from '../save/saves';
const actions = COMMANDS.filter((c) => c.kind === 'action');
export function InstantPlayer({
  invite,
  level,
  look,
  onBack,
  onMute,
  muted,
  submit,
  solved,
}: {
  invite?: React.ReactNode;
  level: LevelDefinition;
  look: Look;
  onBack: () => void;
  onMute: () => void;
  muted: boolean;
  submit: (s: Submission) => Promise<Rewards>;
  solved: (size: number, hints: boolean, paid: Rewards) => void;
}) {
  const [world, setWorld] = useState(() => createWorld(level.world)),
    [before, previous] = useState(world),
    [timeline, setTimeline] = useState<Timeline | null>(null);
  const [hint, hintOpen] = useState(false),
    [error, notify] = useState(''),
    [busy, lock] = useState(false);
  const [retryCommand, setRetryCommand] = useState<(typeof actions)[number]>();
  const [showHint, setShowHint] = useState(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const { state, progress, send } = usePlayback(timeline);
  useLayoutEffect(() => {
    planRunning(state.status === 'playing');
    return () => planRunning(false);
  }, [state.status]);
  const lesson = lessons[level.order - 1]!;
  async function tap(command: (typeof actions)[number]) {
    if (busy || world.status !== 'running') return;
    const name = command.name;
    lock(true);
    setRetryCommand(undefined);
    setShowHint(false);
    notify('');
    const action = command.mapping;
    const next = applyAction(world, action),
      size = next.state.actionsUsed,
      success = next.state.status === 'success';
    const span = { line: 1, column: 1, endLine: 1, endColumn: 2 };
    const run: Timeline = {
      frames: [
        {
          loops: [],
          kind: 'action',
          index: 0,
          state: next.state,
          command: name,
          action,
          events: next.events,
          span,
        },
        { loops: [], kind: 'end', index: 1, state: next.state, span },
      ],
      trail: [],
      outcome: success
        ? { kind: 'success', size, actionsUsed: size }
        : next.state.failure
          ? {
              kind: 'world_failure',
              reason: next.state.failure,
              span,
              actionsUsed: size,
            }
          : {
              kind: 'incomplete',
              unmetGoals: checkGoals(level.world, next.state)
                .filter((g) => !g.met)
                .map((g) => g.goal),
              actionsUsed: size,
            },
    };
    previous(world);
    setWorld(next.state);
    setTimeline(run);
    send({ type: 'RESET' }, run);
    send({ type: 'PLAY' }, run);
    sound('tap');
    sound(
      next.state.failure === 'bumped_wall'
        ? 'wall'
        : next.state.failure === 'fell_in_hole'
          ? 'hole'
          : name === 'move'
            ? 'move'
            : name.startsWith('turn_')
              ? 'turn'
              : name === 'pick_up'
                ? next.events.some(
                    (e) => e.type === 'picked_up' && e.item === 'battery',
                  )
                  ? 'battery'
                  : 'lift'
                : name === 'drop'
                  ? 'drop'
                  : 'wave',
    );
    try {
      const [paid] = await Promise.all([
        submit({
          levelId: level.id,
          outcome: run.outcome.kind,
          ...(!success && {
            reason: missingGoal(next.state) ?? run.outcome.kind,
          }),
          size,
          hintsUsed: Number(hint),
        }),
        new Promise<void>((resolve) =>
          setTimeout(resolve, success ? 820 : 420),
        ),
      ]);
      if (mounted.current && success) solved(size, hint, paid);
    } catch (e) {
      if (mounted.current) {
        notify(actionError(e));
        if (success) setRetryCommand(command);
        setWorld(world);
        previous(world);
        setTimeline(null);
      }
    } finally {
      if (mounted.current) lock(false);
    }
  }
  const lines = world.failure
    ? [reactions[world.failure]![0], clues[world.failure]!]
    : showHint
      ? [level.order === 1 ? prompts.waveHint : prompts.moveHint]
      : world.actionsUsed
        ? level.order === 1
          ? lesson.win
          : [prompts.counts[world.actionsUsed - 1] ?? englishCopy.two]
        : lesson.intro;
  return (
    <main className="instant-player">
      <section className="instant-stage">
        <header className="island-bar">
          <button onClick={onBack}>{message(englishCopy.map)}</button>
          <h1>{display(en[level.titleKey])}</h1>

          <button onClick={onMute} aria-pressed={muted}>
            {muted ? message(englishCopy.unmute) : message(englishCopy.mute)}
          </button>
        </header>
        {retryCommand && (
          <CompletedSaveRetry next={() => void tap(retryCommand)} />
        )}
        {error && <p role="alert">{display(error)}</p>}
        <Goals
          world={world}
          failed={!!world.actionsUsed && world.status !== 'success'}
          audible={true}
        />
        <div className="instant-board">
          <WorldView
            look={look}
            mood={world.actionsUsed ? 'happy' : 'curious'}
            initial={before}
            timeline={timeline}
            index={state.frameIndex}
            progress={progress}
            playing={state.status === 'playing'}
            finished={state.status === 'finished'}
            announcement=""
            count={level.order === 2 ? world.actionsUsed : undefined}
          />
          {!!world.actionsUsed && world.status !== 'success' && (
            <MissingGoal world={world} />
          )}
          <SpeechBubble
            silent={busy}
            automatic={!showHint}
            lines={lines}
            mood={world.actionsUsed ? 'happy' : 'curious'}
            look={look}
          />
        </div>
        {invite}
        <div className="instant-actions">
          {actions
            .filter((c) => level.commands.includes(c.name))
            .map((command) => (
              <button
                key={command.name}
                className="instant-command"
                aria-disabled={busy || world.status !== 'running'}
                onClick={() => void tap(command)}
                aria-label={
                  presentation().locale === 'en'
                    ? command.name
                    : message(command.name) + ' ' + command.name + '()'
                }
              >
                <BlockIcon name={command.name} /> {display(command.name)}
                {presentation().locale !== 'en' && (
                  <code className="command-caption">
                    {' '}
                    {command.name + '()'}
                  </code>
                )}
                {!world.actionsUsed && <PointHand />}
              </button>
            ))}
          {world.failure && (
            <button
              onClick={() => {
                const fresh = createWorld(level.world);
                setWorld(fresh);
                previous(fresh);
                setTimeline(null);
              }}
            >
              {message(englishCopy.tryAgain)}
            </button>
          )}
          <button
            onClick={() => {
              hintOpen(true);
              setShowHint(true);
            }}
          >
            {message(englishCopy.needAHint)}
          </button>
        </div>
      </section>
    </main>
  );
}

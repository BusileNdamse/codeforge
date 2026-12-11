import { useNarratedAdvance } from '../audio/useNarratedAdvance';
import { Goals, MissingGoal, CompletedSaveRetry } from '../play/GoalChecklist';
import {
  PlayHeader,
  PlayPreferences,
  useBoardPreference,
} from '../play/PlayHeader';
import { missingGoal, targetTiles } from '../play/goals';
import play from '../i18n/english/Play.json';
import englishCopy from '../i18n/english/InstantPlayer.json';
import { display, message, presentation } from '../i18n/messages';
import { useLayoutEffect } from 'react';
import { planRunning } from '../audio/narration';
import { PointHand } from '../story/PointHand';

import { useContext, useEffect, useRef, useState } from 'react';
import { applyAction, createWorld, checkGoals } from '@codeforge/engine';
import { COMMANDS, type Timeline } from '@codeforge/runner';
import {
  en,
  levelText,
  lessons,
  reactions,
  clues,
  prompts,
  type LevelDefinition,
  type Look,
  type Rewards,
} from '@codeforge/content';
import { nextRoute } from '../play/route';
import { ShowMe } from '../play/ShowMe';
import { WorldView } from '../world/WorldView';
import { BlockIcon } from '../blocks/BlockIcon';
import { SpeechBubble } from './SpeechBubble';
import { usePlayback } from '../play/usePlayback';
import { sound } from '../audio/audio';
import { actionError } from '../lib/actionError';
import type { Submission } from '../save/saves';
const actions = COMMANDS.filter((c) => c.kind === 'action');
export function InstantPlayer({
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
  solved: (
    size: number,
    hints: boolean,
    paid: Rewards,
    source: string,
    world: import('@codeforge/engine').WorldState,
  ) => void;
}) {
  const preference = useBoardPreference();
  const prefs = useContext(PlayPreferences);
  const [localPython, setPython] = useState(false);
  const python = prefs?.value.codeVisible ?? localPython;
  const togglePython = () =>
    prefs ? void prefs.change({ codeVisible: !python }) : setPython(!python);
  const [world, setWorld] = useState(() => createWorld(level.world)),
    [before, previous] = useState(world),
    [timeline, setTimeline] = useState<Timeline | null>(null);
  const [hints, setHints] = useState(0),
    [error, notify] = useState(''),
    [busy, lock] = useState(false);
  const [retryCommand, setRetryCommand] = useState<(typeof actions)[number]>();
  const [demoOpen, showDemo] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [highlight, point] = useState<{
    id: number;
    tiles: readonly { x: number; y: number }[];
  }>();
  const [commands, setCommands] = useState<string[]>([]);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const { state, progress, send, canvasClock } = usePlayback(timeline, true);
  useLayoutEffect(() => {
    planRunning(state.status === 'playing');
    return () => planRunning(false);
  }, [state.status]);
  const proceed = useNarratedAdvance(level.id);
  const lesson = lessons[level.order - 1]!;
  const availableActions = actions.filter((c) =>
    level.commands.includes(c.name),
  );
  const nextAction =
    !busy && world.status === 'running'
      ? availableActions.find((c) => !commands.includes(c.name + '()'))
      : undefined;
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
          hintsUsed: hints,
        }),
        new Promise<void>((resolve) =>
          setTimeout(resolve, success ? 820 : 420),
        ),
      ]);
      if (mounted.current) {
        const recorded = [...commands, name + '()'];
        setCommands(recorded);
        if (success)
          proceed(() =>
            solved(size, hints > 0, paid, recorded.join('\n'), next.state),
          );
      }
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
      ? [
          hints === 1
            ? nextRoute(world).line
            : levelText(level, level.hints[2].textKey)!,
        ]
      : world.actionsUsed
        ? level.order === 1
          ? lesson.win
          : [prompts.counts[world.actionsUsed - 1] ?? englishCopy.two]
        : lesson.intro;
  return (
    <main className="instant-player">
      <section className="instant-stage">
        <PlayHeader
          {...preference}
          mission={level}
          title={en[level.titleKey]!}
          back={onBack}
          hint={() => {
            setHints((n) => Math.min(2, n + 1));
            setShowHint(true);
          }}
          hints={hints}
          muted={muted}
          python={python}
          onPython={togglePython}
          onMute={onMute}
        />
        {retryCommand && (
          <CompletedSaveRetry next={() => void tap(retryCommand)} />
        )}
        {error && <p role="alert">{display(error)}</p>}
        <div className="instant-board">
          <Goals
            point={(g) =>
              point((v) => ({
                id: (v?.id ?? 0) + 1,
                tiles: targetTiles(world, g),
              }))
            }
            world={world}
            failed={!!world.actionsUsed && world.status !== 'success'}
            audible={true}
          />
          <WorldView
            hint={showHint ? hints : 0}
            mission={level}
            view={preference.boardView === 'simple' ? 'simple' : 'toy'}
            highlight={highlight}
            look={look}
            mood={world.actionsUsed ? 'happy' : 'curious'}
            initial={before}
            timeline={timeline}
            index={state.frameIndex}
            progress={progress}
            canvasClock={canvasClock}
            playing={state.status === 'playing'}
            finished={state.status === 'finished'}
            announcement=""
            count={level.order === 2 ? world.actionsUsed : undefined}
          />
          {!!world.actionsUsed && world.status !== 'success' && (
            <MissingGoal world={world} />
          )}
          <div className="board-message">
            <SpeechBubble
              silent={busy}
              automatic={!showHint}
              lines={lines.slice(0, 1)}
              mood={world.actionsUsed ? 'happy' : 'curious'}
              look={look}
            />
            {showHint && (
              <div className="hint-panel">
                <button onClick={() => showDemo(true)}>
                  {message(play.demo)}
                </button>
                {hints < 2 && (
                  <button onClick={() => setHints(2)}>
                    {message(play.next)}
                  </button>
                )}
                <button onClick={() => setShowHint(false)}>
                  {message(play.done)}
                </button>
              </div>
            )}
          </div>
        </div>
        {demoOpen && (
          <ShowMe
            level={level}
            look={look}
            mode="manual"
            done={() => showDemo(false)}
          />
        )}
        {python && (
          <section className="mission-python" aria-label={message(play.python)}>
            <button onClick={togglePython}>{message(play.close)}</button>
            <pre>{level.commands[0]}()</pre>
          </section>
        )}
        <div className="instant-actions">
          {availableActions.map((command) => (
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
                <code className="command-caption"> {command.name + '()'}</code>
              )}
              {command === nextAction && <PointHand />}
            </button>
          ))}
          {world.failure && (
            <button
              onClick={() => {
                const fresh = createWorld(level.world);
                setCommands([]);
                setWorld(fresh);
                previous(fresh);
                setTimeline(null);
              }}
            >
              {message(englishCopy.tryAgain)}
            </button>
          )}
        </div>
      </section>
    </main>
  );
}

import grove from '../i18n/english/Grove.json';
import { createWorld } from '@codeforge/engine';
import { blockCount } from '@codeforge/blocks';
import goalText from '../i18n/english/Goals.json';
import blockCopy from '../i18n/english/BlockEditor.json';
import { Goals, MissingGoal, CompletedSaveRetry } from './GoalChecklist';
import { missingGoal } from './goals';
import englishCopy from '../i18n/english/LevelPlayer.json';
import { display, message } from '../i18n/messages';
import { useLayoutEffect } from 'react';
import { planRunning } from '../audio/narration';
import { Speaker } from '../audio/Speaker';
import { BlockIcon } from '../blocks/BlockIcon';
import { Gremlin } from '../adventure/Glitch';
import { PointHand } from '../story/PointHand';

import { actionError } from '../lib/actionError';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  entries,
  fromSource,
  history,
  sourceToBlock,
  toSource,
  validate,
  type History,
  type Options,
} from '@codeforge/blocks';
import { PlanBlock } from '../blocks/PlanBlock';
import { BlockEditor } from '../blocks/BlockEditor';
import { message as explainError, type LangError } from '@codeforge/lang';
import {
  prepare,
  simulate,
  simulateVariants,
  explain,
  feedbackText as formatFeedback,
  type Feedback,
  type PrepareOptions,
  type Timeline,
} from '@codeforge/runner';
import { speeds, type Control, type Speed } from '../play/playback';
import { usePlayback } from '../play/usePlayback';
import { WorldView } from '../world/WorldView';
import { CodePanel, type Note } from '../workshop/CodePanel';
import type { WorldDefinition, WorldState } from '@codeforge/engine';
import {
  watchingBug,
  bugInstructions,
  levelText,
  lessons,
  prompts,
  reactions,
  clues,
  type Mood,
  type LevelDefinition,
} from '@codeforge/content';
import type { ReactNode } from 'react';
import '../workshop/workshop.css';

import { SpeechBubble } from '../story/SpeechBubble';
import { sound } from '../audio/audio';
const noNotes: Note[] = [];
const direction = {
  N: englishCopy.north,
  E: englishCopy.east,
  S: englishCopy.south,
  W: englishCopy.west,
};
let serial = 0;
const nextId = () => 'b' + ++serial;
function initialEditor(source: string, conditions = false) {
  const result = fromSource(source, nextId);
  const allowed =
    'doc' in result &&
    (conditions ||
      !entries(result.doc).some(
        (e) => e.block.type === 'if' || e.block.type === 'while',
      ));
  return {
    mode: allowed ? ('blocks' as const) : ('text' as const),
    h: history(allowed ? result.doc : { blocks: [] }),
    text: source,
  };
}
interface PlayerProps {
  level: {
    name: string;
    goal: string;
    source: string;
    definition: WorldDefinition;
    initial: WorldState;
  };
  options: Options;
  unlocks: PrepareOptions;
  onBack: () => void;
  smaller?: () => void;
  suspended?: boolean;
  teachRepeat?: boolean;
  picker?: ReactNode;
  muted?: boolean;
  onMute?: () => void;
  predictionEnabled?: boolean;
  togglePrediction?: () => void;
  offerPrediction?: boolean;
  dismissOffer?: () => void;
  codeAvailable?: boolean;
  codeVisible?: boolean;
  toggleCode?: () => void;
  mission?: LevelDefinition;
  look?: import('@codeforge/content').Look;
  onAttempt?: (
    run: import('../save/saves').Submission,
  ) => Promise<import('@codeforge/content').Rewards>;
  onSolved?: (
    size: number,
    usedHints: boolean,
    paid: import('@codeforge/content').Rewards,
    source: string,
  ) => void;
}
function stopReason(run: Timeline) {
  if (
    run.failedWorld &&
    run.outcome.kind === 'world_failure' &&
    run.outcome.reason === 'nothing_to_pick_up'
  )
    return grove.emptyPickup;
  return 'exhaustedWhile' in run.outcome && run.outcome.exhaustedWhile
    ? grove.loop
    : missingGoal(run.frames[run.frames.length - 1]!.state, !!run.failedWorld);
}
function RunFinished({ onFinish }: { onFinish: () => void }) {
  useEffect(onFinish, [onFinish]);
  return null;
}
function feedbackText(entry: Feedback, mode: 'blocks' | 'text') {
  return formatFeedback(entry, mode, message);
}
export function LevelPlayer({
  level,
  options: shortOptions,
  unlocks,
  onBack,
  picker,
  teachRepeat,
  smaller,
  suspended,
  mission,
  muted,
  onMute,
  onSolved,
  codeAvailable,
  codeVisible,
  toggleCode,
  predictionEnabled,
  togglePrediction,
  offerPrediction,
  dismissOffer,
  onAttempt,
  look,
}: PlayerProps) {
  const [longPlan, allowLongPlan] = useState(false);
  const options = useMemo(
    () =>
      longPlan && mission
        ? { unlockedCommands: mission.commands }
        : shortOptions,
    [longPlan, shortOptions, mission],
  );
  const [picking, ask] = useState(false),
    [prediction, mark] = useState<{ x: number; y: number } | null>(null);
  const [predictionLine, sayPrediction] = useState('');
  const [predictionPrize, showPrize] = useState(false);
  const [declined, decline] = useState(false);
  const eligible = !mission?.kind && !!mission && mission.order >= 4;
  const [hints, reveal] = useState(0),
    [failures, countFailure] = useState(0);
  const reactionCounts = useRef(new Map<string, number>());
  const [variant, chooseVariant] = useState(0);
  const [turn, previewTurn] = useState<string>();
  const [ran, markRun] = useState(false);
  const [expanded, expand] = useState(0);
  const receipt = useRef<{
    claim: () => Promise<import('@codeforge/content').Rewards | null>;
    hints: number;
    source: string;
  } | null>(null);
  useEffect(
    () => () => {
      receipt.current = null;
    },
    [],
  );
  const counted = useRef(false);
  const [fold, setFold] = useState<'moves' | 'repeat' | undefined>(
    teachRepeat ? 'moves' : undefined,
  );
  const [moreControls, setMoreControls] = useState(false);
  const [showTimeline, setShowTimeline] = useState(false);
  const [editor, setEditor] = useState(() =>
    initialEditor(
      teachRepeat ? Array(6).fill('move()').join('\n') : level.source,
      !!mission?.conditionBlocks?.length,
    ),
  );
  useEffect(() => {
    if (fold !== 'moves') return;
    const timer = setTimeout(() => {
      setEditor(initialEditor('for i in range(6):\n    move()'));
      setFold('repeat');
    }, 2600);
    return () => clearTimeout(timer);
  }, [fold]);
  const [saveError, setSaveError] = useState('');
  const [modeNote, setModeNote] = useState(''),
    [showPython, setShowPython] = useState(false);
  const blocks = editor.mode === 'blocks';
  const [starterIds] = useState(
    () => new Set(entries(editor.h.doc).map((e) => e.block.id)),
  );
  const compiled = useMemo(() => toSource(editor.h.doc), [editor.h.doc]);
  const problems = useMemo(
    () => validate(editor.h.doc, options),
    [editor.h.doc, options],
  );
  const source = blocks ? compiled.source : editor.text;
  const invalid =
    !!fold || (blocks && (problems.length > 0 || !editor.h.doc.blocks.length));
  const [timeline, setTimeline] = useState<Timeline | null>(null);
  const [errors, setErrors] = useState<LangError[]>([]);
  const { state, progress, send } = usePlayback(timeline);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const finished = state.status === 'finished',
    playing = state.status === 'playing';
  useLayoutEffect(() => {
    planRunning(playing);
    return () => planRunning(false);
  }, [playing]);

  const [previewWorld, setPreviewWorld] = useState(1);
  const frame = timeline?.frames[state.frameIndex];
  const worldNumber = frame?.worldNumber ?? previewWorld;
  const definition = mission?.variants?.[worldNumber - 1] ?? level.definition;
  const initial = useMemo(
    () =>
      definition === level.definition ? level.initial : createWorld(definition),
    [definition, level],
  );
  const world = frame?.state ?? initial;
  const simulatePlan = useCallback(
    (p: import('@codeforge/runner').Prepared) =>
      mission?.variants
        ? simulateVariants(p, mission.variants)
        : simulate(p, level.definition),
    [mission, level],
  );
  const solvedWorld = frame?.transition;
  useEffect(() => {
    if (solvedWorld && playing) sound('star');
  }, [solvedWorld, playing, worldNumber]);
  const feedback = useMemo(
    () =>
      timeline
        ? explain(
            timeline.outcome,
            timeline.frames[timeline.frames.length - 1]!.state.definition,
          )
        : [],
    [timeline],
  );
  const notes = useMemo(() => {
    if (errors.length)
      return errors.map((e) => ({
        span: e.span,
        text: explainError(e, message),
      }));
    if (finished || world.failure)
      return feedback.flatMap((f) =>
        f.span
          ? [
              {
                span: f.span,
                text: feedbackText(f, blocks ? 'blocks' : 'text'),
              },
            ]
          : [],
      );
    return noNotes;
  }, [errors, finished, world.failure, feedback, blocks]);
  const reset = useCallback(() => {
    counted.current = false;
    receipt.current = null;
    setSaveError('');
    markRun(false);
    ask(false);
    mark(null);
    sayPrediction('');
    showPrize(false);
    setTimeline(null);
    setErrors([]);
    send({ type: 'RESET' });
    setModeNote('');
  }, [send]);
  const edit = useCallback(
    (text: string) => {
      reset();
      setEditor((e) => ({ ...e, text }));
    },
    [reset],
  );
  const commit = useCallback(
    (h: History) => {
      reset();
      setEditor((e) => ({ ...e, h }));
    },
    [reset],
  );
  function switchMode(mode: 'blocks' | 'text') {
    if (mode === editor.mode) return;
    if (mode === 'text') {
      reset();
      setEditor({ ...editor, mode, text: compiled.source });
      return;
    }
    if (picker && initialEditor(level.source).mode === 'text') {
      setModeNote(englishCopy.thisWorldNeedsBlocksFromALaterRegion);
      return;
    }
    const read = fromSource(editor.text, nextId);
    if (
      'doc' in read &&
      !mission?.conditionBlocks?.length &&
      entries(read.doc).some(
        (e) => e.block.type === 'if' || e.block.type === 'while',
      )
    ) {
      setModeNote(englishCopy.thisWorldNeedsBlocksFromALaterRegion);
      return;
    }
    if ('unsupported' in read) {
      setModeNote(read.unsupported);
      return;
    }
    reset();
    setEditor({
      ...editor,
      mode,
      h: editor.text === compiled.source ? editor.h : history(read.doc),
    });
  }
  const control = useCallback(
    (action: Control, tile?: { x: number; y: number }) => {
      if (invalid && (action.type === 'PLAY' || action.type === 'STEP_FORWARD'))
        return;
      if (
        action.type === 'PLAY' &&
        eligible &&
        predictionEnabled &&
        !tile &&
        (!timeline || finished || !receipt.current)
      ) {
        ask(true);
        sayPrediction('');
        showPrize(false);
        mark(null);
        return;
      }
      if (tile) {
        ask(false);
        mark(tile);
      }
      if (action.type === 'RESET' || (finished && action.type === 'PLAY'))
        counted.current = false;
      if (
        (action.type === 'PLAY' || action.type === 'STEP_FORWARD') &&
        mission
      ) {
        sound('go');
        markRun(true);
      }
      let run = timeline;
      if (!run && (action.type === 'PLAY' || action.type === 'STEP_FORWARD')) {
        const result = prepare(source, unlocks);
        if (!result.ok) {
          setErrors(result.errors.slice(0, 1));
          return;
        }
        run = simulatePlan(result);
        setTimeline(run);
      }
      if (action.type === 'RESET') {
        receipt.current = null;
        ask(false);
        mark(null);
        sayPrediction('');
        showPrize(false);
      }
      if (
        (action.type === 'PLAY' || action.type === 'STEP_FORWARD') &&
        run &&
        mission &&
        onAttempt &&
        (finished || !receipt.current)
      ) {
        setSaveError('');
        if (run.outcome.kind !== 'success') {
          const reason =
            explain(
              run.outcome,
              run.frames[run.frames.length - 1]!.state.definition,
            )[0]?.messageKey ?? 'runtime_error';
          const n = reactionCounts.current.get(reason) ?? 0;
          chooseVariant(n);
          reactionCounts.current.set(reason, n + 1);
        }
        const submission = {
          levelId: mission.id,
          ...(run.failedWorld && { failedWorld: run.failedWorld }),
          ...(run.outcome.kind !== 'success' && {
            reason: stopReason(run) ?? run.outcome.kind,
          }),
          outcome: run.outcome.kind,
          size:
            run.outcome.kind === 'success'
              ? run.outcome.size
              : blockCount(editor.h.doc),
          hintsUsed: hints,
          source,
          readPython: !!codeVisible,
          predictionCorrect:
            !!tile &&
            run.frames[run.frames.length - 1]?.state.robot.x === tile.x &&
            run.frames[run.frames.length - 1]?.state.robot.y === tile.y,
        };
        let payment:
          Promise<import('@codeforge/content').Rewards | null> | undefined;
        const claim = () =>
          (payment ??= Promise.resolve()
            .then(() => onAttempt(submission))
            .catch((error: unknown) => {
              payment = undefined;
              setSaveError(actionError(error));
              return null;
            }));
        receipt.current = { hints, source, claim };
        if (action.type === 'PLAY' && run.outcome.kind !== 'success')
          void claim();
      }
      send(action, run);
    },
    [
      timeline,
      source,
      simulatePlan,
      send,
      invalid,
      unlocks,
      finished,
      mission,
      onAttempt,
      hints,
      editor.h.doc,
      eligible,
      predictionEnabled,
      codeVisible,
    ],
  );
  useEffect(() => {
    function key(e: KeyboardEvent) {
      const target = e.target;
      if (
        suspended ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        !(target instanceof HTMLElement) ||
        e.defaultPrevented ||
        target.closest(
          'textarea,input,select,[role=tree],[role=dialog],[contenteditable=true]',
        )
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
      if (
        !command ||
        (mission &&
          ((command.startsWith('STEP') &&
            !mission.ui.controls.includes('step')) ||
            (command === 'RESET' && !mission.ui.controls.includes('reset'))))
      )
        return;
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
  }, [control, playing, mission, suspended]);
  const finishRun = useCallback(() => {
    if (!mission || !timeline || counted.current) return;
    counted.current = true;
    const attempt = receipt.current;
    if (!attempt) return;
    const payment = attempt.claim();
    if (prediction) {
      void payment.then((paid) => {
        if (receipt.current === attempt) showPrize(!!paid?.predictionCrystal);
      });
      const final = timeline.frames[timeline.frames.length - 1]!.state.robot;
      sayPrediction(
        final.x === prediction.x && final.y === prediction.y
          ? englishCopy.youReadMyPlanLikeAComputer
          : englishCopy.letsSeeWhereIReallyWent,
      );
    }
    if (timeline.outcome.kind === 'success') {
      const size = timeline.outcome.size;
      void payment.then((paid) => {
        if (paid && receipt.current === attempt)
          onSolved?.(size, attempt.hints > 0, paid, attempt.source);
      });
    } else if (!watchingBug(mission.starterSource, attempt.source))
      countFailure((n) => n + 1);
  }, [mission, timeline, onSolved, prediction]);
  const last = (timeline?.frames.length ?? 1) - 1;
  function nextHint() {
    if (hints === 1 && !invalid) {
      let run = timeline;
      if (!run) {
        const prepared = prepare(source, unlocks);
        if (prepared.ok) run = simulatePlan(prepared);
      }
      if (run && run.outcome.kind !== 'success') {
        setTimeline(run);
        send({ type: 'SEEK', index: run.frames.length - 1 }, run);
      }
    }
    expand(hints + 1);
    reveal(hints + 1);
  }
  const partial = useMemo(() => {
    if (!mission || hints < 4) return [];
    const read = fromSource(mission.referenceSolution, nextId);
    return 'doc' in read
      ? read.doc.blocks.slice(0, mission.hints[3].lines)
      : [];
  }, [mission, hints]);
  const { x, y, facing } = world.robot;
  const position = message(englishCopy.columnXRowYFacingValue, {
    x: x,
    y: y,
    value: message(direction[facing]),
  });
  const announcement = finished
    ? feedback.map((f) => feedbackText(f, blocks ? 'blocks' : 'text')).join(' ')
    : errors.length
      ? notes
          .map((n) =>
            message(englishCopy.lineLineText, {
              line: n.span.line,
              text: n.text,
            }),
          )
          .join(' ')
      : state.status === 'paused'
        ? blocks
          ? mission
            ? englishCopy.pausedOnThisBlock
            : position
          : message(englishCopy.lineValuePosition, {
              value: frame?.span?.line ?? 1,
              position: position,
            })
        : '';
  const lesson = mission
    ? (mission.story ?? lessons[mission.order - 1])
    : undefined;
  const reactionKey = feedback[0]?.messageKey ?? 'runtime_error';
  const battery =
    frame?.kind === 'action' &&
    frame.events.some((e) => e.type === 'picked_up' && e.item === 'battery');
  useEffect(() => {
    if (!mission || !playing || frame?.kind !== 'action') return;
    const failed = frame.state.failure;
    sound(
      failed === 'bumped_wall'
        ? 'wall'
        : failed === 'fell_in_hole'
          ? 'hole'
          : battery
            ? 'battery'
            : frame.action === 'move_forward'
              ? 'move'
              : frame.action.startsWith('turn_')
                ? 'turn'
                : frame.action === 'pick_up'
                  ? 'lift'
                  : frame.action === 'drop'
                    ? 'drop'
                    : 'wave',
    );
  }, [frame, playing, mission, battery]);
  const ahead = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] } as const;
  const [dx, dy] = ahead[facing],
    worried = world.tiles[y + dy]?.[x + dx] === 'o';
  const failed =
      (finished || !!world.failure) && timeline?.outcome.kind !== 'success',
    mood: Mood =
      world.failure === 'bumped_wall'
        ? 'dizzy'
        : failed
          ? 'surprised'
          : world.status === 'success'
            ? 'proud'
            : worried
              ? 'worried'
              : battery
                ? 'happy'
                : playing
                  ? 'idle'
                  : 'curious';
  const variants = reactions[reactionKey] ?? reactions.runtime_error!;
  const extendedFailure =
    !!mission?.bugKind &&
    ['wrong', 'count', 'placement'].includes(mission.bugKind) &&
    failed &&
    entries(editor.h.doc).length > starterIds.size;
  const lines = extendedFailure
    ? [englishCopy.glitchHidAWrongBlockInMyPlanTryChangingOneNotAddingMore]
    : fold
      ? [
          fold === 'moves'
            ? englishCopy.sixMovesThatsALotOfBlocksWatchThis
            : englishCopy.oneRepeatHoldsAllSixMoves,
        ]
      : predictionLine
        ? [predictionLine]
        : failed && mission?.bugKind
          ? [bugInstructions[mission.bugKind]]
          : failed
            ? [
                mission?.story
                  ? reactionKey === 'too_many_actions'
                    ? englishCopy.iKeptGoingAndGoing
                    : mission.story.failure
                  : variants[variant % variants.length]!,
                clues[reactionKey] ?? clues.runtime_error!,
              ]
            : battery
              ? [prompts.snack]
              : mission?.id === 'lab-03' && editor.h.doc.blocks.length > 0
                ? [prompts.go]
                : mission?.starterSource && !ran
                  ? [bugInstructions[mission.bugKind ?? 'wrong']]
                  : (lesson?.intro ?? []);
  if (suspended) return null;
  const visible = (control: LevelDefinition['ui']['controls'][number]) =>
    !mission || mission.ui.controls.includes(control);
  return (
    <main
      className={
        'workshop' +
        (blocks ? ' blocks-mode' : '') +
        (mission ? ' mission-player' : '')
      }
      data-region={mission?.region}
      data-fold={fold}
    >
      {saveError && (
        <p className="save-notice" role="alert">
          {display(saveError)}
        </p>
      )}
      {saveError && finished && timeline?.outcome.kind === 'success' && (
        <CompletedSaveRetry
          next={() => {
            setSaveError('');
            counted.current = false;
            finishRun();
          }}
        />
      )}
      {finished && <RunFinished onFinish={finishRun} />}
      {mission && (
        <header className="mission-bar">
          <button onClick={onBack}>
            {mission.kind === 'easier'
              ? message(englishCopy.returnToFullMission)
              : message(englishCopy.map)}
          </button>
          <h1 className="mission-name" ref={heading} tabIndex={-1}>
            {display(level.name)}
          </h1>
          {codeAvailable && (
            <button
              className="mission-code"
              aria-pressed={!!codeVisible}
              onClick={toggleCode}
            >
              {message(englishCopy.code)}
            </button>
          )}

          <button onClick={onMute} aria-pressed={muted}>
            {muted ? message(englishCopy.unmute) : message(englishCopy.mute)}
          </button>
          <button
            className={failures === 2 && hints < 4 ? 'hint-pulse' : undefined}
            onClick={() => {
              if (hints < 4) nextHint();
              document
                .querySelector('.hint-panel')
                ?.scrollIntoView({ block: 'nearest' });
            }}
          >
            {!hints
              ? message(englishCopy.needAHint)
              : hints < 4
                ? message(englishCopy.nextHint)
                : message(englishCopy.hints)}
          </button>
        </header>
      )}
      {mission && (
        <div className="mission-goal">
          <Goals world={world} audible={ran} failed={!!failed} />
          <Speaker text={level.goal} disabled={playing} />
        </div>
      )}
      <div className="work-bar">
        <div className="bar-inner">
          <strong>
            <span aria-hidden="true" className="brand-icon">
              <BlockIcon name="power" />
            </span>{' '}
            {message(englishCopy.codeForge)}
          </strong>
          <button onClick={onBack}>
            <span aria-hidden="true">
              <BlockIcon name="back" />
            </span>{' '}
            {message(englishCopy.levels)}
          </button>
        </div>
      </div>
      <div className="work-body">
        <section className="work-card board" aria-labelledby="world-name">
          <div className="card-head">
            <h2 id="world-name">
              <span aria-hidden="true">
                <BlockIcon name="grid" />
              </span>{' '}
              {display(level.name)}
            </h2>
            <span className="meta">
              {world.tiles[0]?.length} × {world.tiles.length}
            </span>
          </div>
          {picking && (
            <p className="prediction-prompt" role="status">
              {message(englishCopy.whereWillIStopTapATile)}
            </p>
          )}
          {mission?.variants && (
            <div
              className="world-strip"
              role="group"
              aria-label={message(grove.worlds)}
            >
              <span className="sr-only" id="world-completed">
                {message(grove.complete)}
              </span>
              {mission.variants.map((_, i) => {
                const met =
                  !!frame &&
                  (worldNumber > i + 1 ||
                    (worldNumber === i + 1 && world.status === 'success'));
                return (
                  <button
                    key={i}
                    aria-pressed={i + 1 === worldNumber}
                    aria-describedby={met ? 'world-completed' : undefined}
                    data-met={met}
                    disabled={playing}
                    onClick={() => {
                      reset();
                      setPreviewWorld(i + 1);
                    }}
                  >
                    {met && <BlockIcon name="check" />}
                    {message(grove.world, { number: i + 1 })}
                  </button>
                );
              })}
            </div>
          )}
          <WorldView
            picking={picking}
            prediction={prediction}
            onPick={(p) => control({ type: 'PLAY' }, p)}
            look={look}
            mood={mission ? mood : undefined}
            turn={!playing ? turn : undefined}
            initial={initial}
            timeline={timeline}
            index={state.frameIndex}
            progress={progress}
            playing={playing}
            finished={finished}
            announcement={display(announcement)}
          />
          {predictionPrize && (
            <p className="prediction-prompt">
              {message(englishCopy.label1CrystalForPredictingTheStoppingTile)}
            </p>
          )}
          {mission && (
            <SpeechBubble
              silent={playing}
              mood={mood}
              lines={
                failed && failures >= 2 && hints < 4
                  ? [...lines, goalText.hint]
                  : lines
              }
              look={look}
            />
          )}
          {mission && failed && (
            <MissingGoal
              world={world}
              worldNumber={frame?.worldNumber}
              reason={timeline ? stopReason(timeline) : undefined}
            />
          )}
          {smaller && failures >= 3 && !declined && (
            <section className="smaller-offer">
              <strong>
                {message(englishCopy.wantToPractiseOnASmallerVersionFirst)}
              </strong>
              <button
                onClick={() => {
                  decline(true);
                  smaller();
                }}
              >
                {message(englishCopy.trySmallerVersion)}
              </button>
              <button onClick={() => decline(true)}>
                {message(englishCopy.keepMyMission)}
              </button>
            </section>
          )}
          {!mission && finished && (
            <section
              className="feedback"
              aria-label={message(englishCopy.runFeedback)}
            >
              <span aria-hidden="true">
                {timeline?.outcome.kind === 'success' ? (
                  <BlockIcon name="check" />
                ) : (
                  '!'
                )}
              </span>
              <div>
                {feedback.map((f, i) => (
                  <p key={i}>
                    {display(feedbackText(f, blocks ? 'blocks' : 'text'))}
                  </p>
                ))}
              </div>
            </section>
          )}
          {!mission && (
            <div className="board-foot">
              <span>
                <b aria-hidden="true">
                  <BlockIcon name="target" />
                </b>{' '}
                ({x}, {y}) · {display(direction[facing])}
              </span>
              <span>
                {world.actionsUsed}{' '}
                {world.actionsUsed === 1
                  ? message(englishCopy.action)
                  : message(englishCopy.actions)}
              </span>
            </div>
          )}
        </section>
        <div className="program-scroll">
          <header className="work-heading">
            {mission?.starterSource && (
              <span
                className="hiding-glitch"
                aria-label={message(englishCopy.glitchIsHiding)}
              >
                <Gremlin />
              </span>
            )}
            <div>
              {!mission && (
                <h1 ref={heading} tabIndex={-1}>
                  {message(englishCopy.workshop)}
                </h1>
              )}
              <p>{display(level.goal)}</p>
            </div>
            {picker}
          </header>
          {!mission && (
            <div
              className="mode-strip"
              role="group"
              aria-label={message(englishCopy.editorMode)}
            >
              <button
                aria-pressed={blocks}
                onClick={() => switchMode('blocks')}
              >
                {message(englishCopy.blocks)}
              </button>
              <button aria-pressed={!blocks} onClick={() => switchMode('text')}>
                {message(englishCopy.text)}
              </button>
              {blocks && (
                <button
                  className="python-toggle"
                  aria-expanded={showPython}
                  onClick={() => setShowPython(!showPython)}
                >
                  {showPython
                    ? message(englishCopy.hidePython)
                    : message(englishCopy.showPython)}
                </button>
              )}
            </div>
          )}
          {modeNote && (
            <p role="status" className="mode-note">
              {display(modeNote)}
            </p>
          )}
          {blocks && (
            <BlockEditor
              planAction={
                codeAvailable && (
                  <button
                    className="wide-code"
                    aria-label={message(englishCopy.code)}
                    aria-pressed={!!codeVisible}
                    onClick={toggleCode}
                  >
                    {message(englishCopy.code)}
                    {codeVisible && (
                      <span className="toggle-language">
                        {message(blockCopy.python)}
                      </span>
                    )}
                  </button>
                )
              }
              python={codeAvailable && codeVisible ? compiled : undefined}
              mission={mission}
              previewTurn={previewTurn}
              addedIds={
                extendedFailure
                  ? new Set(
                      entries(editor.h.doc)
                        .filter((e) => !starterIds.has(e.block.id))
                        .map((e) => e.block.id),
                    )
                  : undefined
              }
              guidePalette={
                mission?.id === 'lab-03' && !editor.h.doc.blocks.length
              }
              running={playing}
              allowRepeat={!mission || mission.features.includes('for')}
              counters={
                new Map(
                  frame?.loops.map((loop) => [
                    compiled.map.byLine.get(loop.span.line),
                    message(englishCopy.loopProgress, {
                      current: loop.index,
                      total: loop.total,
                    }),
                  ]),
                )
              }
              ghost={expanded === 4 ? partial : []}
              hintPanel={
                fold ? (
                  <div className="repeat-guide">
                    <button
                      disabled={fold === 'moves'}
                      onClick={() => {
                        setEditor(initialEditor(''));
                        setFold(undefined);
                      }}
                    >
                      {message(englishCopy.buildMyLoop)}
                    </button>
                  </div>
                ) : (
                  mission &&
                  hints > 0 && (
                    <section
                      className="hint-panel"
                      aria-label={message(englishCopy.hints)}
                    >
                      <Speaker disabled={playing} />
                      <strong>
                        {mission.kind
                          ? message(englishCopy.tryAPlanWith)
                          : message(englishCopy.solveItIn)}{' '}
                        {mission.starTarget}{' '}
                        {mission.starTarget === 1
                          ? message(englishCopy.block)
                          : message(englishCopy.blocks2)}{' '}
                        {mission.kind ? '' : message(englishCopy.forAStar)}
                      </strong>
                      {hints === 1 && !mission.kind && (
                        <p>
                          {message(
                            englishCopy.hintsAreFreeTheThirdStarIsForSolvingWithoutThem,
                          )}
                        </p>
                      )}
                      {hints > 1 && (
                        <div className="hint-chips">
                          {Array.from({ length: hints }, (_, i) => i + 1)
                            .filter((n) => n !== expanded)
                            .map((n) => (
                              <button key={n} onClick={() => expand(n)}>
                                {message(englishCopy.hint)}
                                {n}
                              </button>
                            ))}
                        </div>
                      )}
                      {expanded === 1 && (
                        <p>
                          {display(
                            levelText(mission, mission.hints[0].textKey),
                          )}
                        </p>
                      )}
                      {expanded === 2 && (
                        <p>
                          {finished
                            ? display(
                                feedback
                                  .map((f) => feedbackText(f, 'blocks'))
                                  .join(' '),
                              )
                            : message(
                                englishCopy.runYourBlocksToSeeWhereRobotStops,
                              )}
                        </p>
                      )}
                      {expanded === 3 && (
                        <>
                          <p>
                            {display(
                              levelText(mission, mission.hints[2].textKey),
                            )}
                          </p>
                          <ol
                            className="mini-blocks"
                            aria-label={message(englishCopy.exampleBlocks)}
                          >
                            {mission.hints[2].source
                              .split('\n')
                              .map((line, i) => (
                                <li key={i}>
                                  <PlanBlock line={line} />
                                </li>
                              ))}
                          </ol>
                        </>
                      )}
                      {expanded === 4 && (
                        <p>
                          {partial.length
                            ? message(englishCopy.tapAFadedBlockToCopyIt)
                            : message(
                                englishCopy.tryChoosingTheFirstBlockYourself,
                              )}
                        </p>
                      )}
                      {hints < 4 && (
                        <button
                          className={
                            failures === 2 && hints < 4
                              ? 'hint-pulse'
                              : undefined
                          }
                          onClick={nextHint}
                        >
                          {hints === 0
                            ? message(englishCopy.needAHint)
                            : message(englishCopy.nextHint)}
                        </button>
                      )}
                    </section>
                  )
                )
              }
              h={editor.h}
              commit={commit}
              nextId={nextId}
              options={options}
              extendPlan={
                mission && !longPlan ? () => allowLongPlan(true) : undefined
              }
              demonstrating={!!fold}
              problems={fold ? [] : problems}
              active={
                frame?.span
                  ? sourceToBlock(compiled.map, frame.span)
                  : undefined
              }
              failure={
                notes[0]?.text ??
                (mission &&
                hints >= 2 &&
                finished &&
                timeline?.outcome.kind === 'incomplete'
                  ? feedback.map((f) => feedbackText(f, 'blocks')).join(' ')
                  : undefined)
              }
            />
          )}
          {!mission && (
            <div
              className={
                blocks
                  ? 'python-panel ' + (showPython ? 'open' : 'closed')
                  : 'text-panel'
              }
            >
              <CodePanel
                source={source}
                change={edit}
                playing={playing}
                readOnly={blocks}
                span={frame?.span}
                notes={notes}
              />
            </div>
          )}
        </div>
        <section
          className="work-card transport"
          aria-label={message(englishCopy.playbackControls)}
        >
          {offerPrediction && (
            <p className="prediction-prompt">
              {message(englishCopy.wantToGuessWhereIllStopBeforeIGo)}{' '}
              <button onClick={dismissOffer}>
                {message(englishCopy.gotIt)}
              </button>
            </p>
          )}
          <div className="transport-row" data-more={moreControls}>
            {eligible && (
              <button
                aria-pressed={!!predictionEnabled}
                onClick={() => {
                  ask(false);
                  mark(null);
                  togglePrediction?.();
                }}
              >
                {message(englishCopy.predict)}
              </button>
            )}
            {visible('go') &&
              (mission ? (
                <button
                  className={
                    'primary go-command ' + (!invalid && !ran ? 'pulse-go' : '')
                  }
                  data-transport
                  disabled={invalid}
                  onClick={() => control({ type: playing ? 'PAUSE' : 'PLAY' })}
                >
                  {playing
                    ? message(englishCopy.pause)
                    : message(englishCopy.gO)}
                  {mission.id === 'lab-03' && !invalid && !ran && <PointHand />}
                </button>
              ) : (
                <>
                  {' '}
                  <button
                    className="primary"
                    data-transport
                    onClick={() => control({ type: 'PLAY' })}
                    disabled={playing || invalid}
                  >
                    <span aria-hidden="true">
                      <BlockIcon name="executing" />
                    </span>{' '}
                    {finished
                      ? message(englishCopy.replay)
                      : timeline
                        ? message(englishCopy.play)
                        : message(englishCopy.run)}
                  </button>
                  <button
                    data-transport
                    onClick={() => control({ type: 'PAUSE' })}
                    disabled={!playing}
                  >
                    <span aria-hidden="true">
                      <BlockIcon name="pause" />
                    </span>{' '}
                    {message(englishCopy.pause)}
                  </button>
                </>
              ))}
            {visible('step') && (
              <>
                {' '}
                {!mission && (
                  <button
                    onClick={() => control({ type: 'STEP_BACK' })}
                    disabled={!state.frameIndex}
                  >
                    <span aria-hidden="true">
                      <BlockIcon name="back" />
                    </span>{' '}
                    {message(englishCopy.stepBack)}
                  </button>
                )}
                <button
                  onClick={() => control({ type: 'STEP_FORWARD' })}
                  disabled={finished || invalid}
                >
                  <span aria-hidden="true">
                    <BlockIcon name="forward" />
                  </span>{' '}
                  {mission
                    ? message(englishCopy.step)
                    : message(englishCopy.stepForward)}
                  {mission?.order === 6 && !timeline && <PointHand />}
                </button>
              </>
            )}
            {mission &&
              (visible('speed') || visible('reset') || visible('timeline')) && (
                <button
                  className="more-controls"
                  aria-expanded={moreControls}
                  onClick={() => setMoreControls(!moreControls)}
                >
                  {message(englishCopy.more)}
                </button>
              )}
            <div className="transport-extra">
              {visible('reset') && (
                <button
                  onClick={() => control({ type: 'RESET' })}
                  disabled={!timeline}
                >
                  <span aria-hidden="true">
                    <BlockIcon name="reset" />
                  </span>{' '}
                  {message(englishCopy.reset)}
                </button>
              )}
              {visible('speed') && (
                <label className="speed">
                  <span>
                    <BlockIcon name="power" />
                    {message(englishCopy.speed)}
                  </span>
                  <select
                    aria-label={message(englishCopy.playbackSpeed)}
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
              )}
              {mission && visible('timeline') && (
                <button
                  className="timeline-choice"
                  disabled={!timeline || playing}
                  aria-pressed={showTimeline}
                  onClick={() => {
                    setShowTimeline(!showTimeline);
                    setMoreControls(false);
                  }}
                >
                  {message(englishCopy.timeline)}
                </button>
              )}
            </div>
          </div>
          {visible('timeline') && (
            <label
              className="scrub"
              data-open={!!timeline && !playing && showTimeline}
            >
              <span>
                <BlockIcon name="forward" />
                {message(englishCopy.timeline2)}
              </span>
              <input
                type="range"
                aria-label={message(englishCopy.timeline)}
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
          )}
        </section>
      </div>
    </main>
  );
}

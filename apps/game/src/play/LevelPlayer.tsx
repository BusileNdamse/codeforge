import { classify, type CoachingHistory } from './mistake';
import { MistakeCard, mistakeLine } from './MistakeCard';
import { SkipReading } from '../audio/Speaker';
import { useNarratedAdvance } from '../audio/useNarratedAdvance';
import { playableBounds } from '../world/drawWorld';
import actionCopy from '../i18n/english/Screens.json';
import { PatternStrip } from './MissionCard';
import { PlayHeader, PlayPreferences, useBoardPreference } from './PlayHeader';
import play from '../i18n/english/Play.json';
import { targetTiles } from './goals';
import './mission.css';
import grove from '../i18n/english/Grove.json';
import { checkGoals, createWorld, type Goal } from '@codeforge/engine';
import factory from '../i18n/english/Factory.json';
import { simulateNotebook } from './notebook';
import { isGroup, blockCount } from '@codeforge/blocks';
import blockCopy from '../i18n/english/BlockEditor.json';
import { Goals, MissingGoal, CompletedSaveRetry } from './GoalChecklist';
import { missingGoal } from './goals';
import englishCopy from '../i18n/english/LevelPlayer.json';
import { display, message } from '../i18n/messages';
import { useContext, useLayoutEffect } from 'react';
import { afterReading, planRunning, stopReading } from '../audio/narration';
import { BlockIcon } from '../blocks/BlockIcon';
import { nextRoute } from './route';
import { ShowMe } from './ShowMe';
import { Gremlin } from '../adventure/Glitch';
import { PointHand } from '../story/PointHand';

import { actionError } from '../lib/actionError';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  entries,
  fromSource,
  history,
  record,
  undo,
  sourceToBlock,
  toSource,
  validate,
  type History,
  type Options,
} from '@codeforge/blocks';
import { BlockEditor, type TutorialTip } from '../blocks/BlockEditor';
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
import boardCopy from '../i18n/english/WorldView.json';
import { morphDuration } from '../world/projection';
import { motionQuery } from '../world/motion';
import { WorldView } from '../world/WorldView';
import { CodePanel, type Note } from '../workshop/CodePanel';
import type { WorldDefinition, WorldState } from '@codeforge/engine';
import {
  watchingBug,
  bugInstructions,
  levelText,
  lessons,
  prompts,
  type Mood,
  type LevelDefinition,
} from '@codeforge/content';
import type { ReactNode } from 'react';
import '../workshop/workshop.css';

import { SpeechBubble } from '../story/SpeechBubble';
import { chirp, sound } from '../audio/audio';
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
  picker?: ReactNode;
  muted?: boolean;
  onMute?: () => void;
  predictionEnabled?: boolean;
  togglePrediction?: () => void;
  codeVisible?: boolean;
  toggleCode?: () => void;
  mission?: LevelDefinition;
  look?: import('@codeforge/content').Look;
  coaching?: CoachingHistory | undefined;
  onAttempt?: (
    run: import('../save/saves').Submission,
  ) => Promise<import('@codeforge/content').Rewards>;
  onSolved?: (
    size: number,
    usedHints: boolean,
    paid: import('@codeforge/content').Rewards,
    source: string,
    world: import('@codeforge/engine').WorldState,
  ) => void;
}
function stopReason(run: Timeline, level?: LevelDefinition) {
  if (
    level?.notebook &&
    run.outcome.kind === 'incomplete' &&
    run.outcome.unmetGoals.length === 0
  )
    return factory.rule;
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
  smaller,
  suspended,
  mission,
  muted,
  onMute,
  onSolved,
  codeVisible,
  toggleCode,
  predictionEnabled,
  togglePrediction,
  onAttempt,
  coaching,
  look,
}: PlayerProps) {
  const [coachingMode, showMistake] = useState<'auto' | 'manual' | false>(
    false,
  );
  const preference = useBoardPreference();
  const prefs = useContext(PlayPreferences);
  const [tips, setTips] = useState(prefs?.value.editorTips ?? '');
  const teach = useCallback(
    (tip: TutorialTip) => {
      if (!mission || tips.split(',').includes(tip)) return;
      const next = [tips, tip].filter(Boolean).join(',');
      setTips(next);
      void prefs?.change({ editorTips: next });
    },
    [mission, prefs, tips],
  );
  const [boardExpanded, expandBoard] = useState(false);
  useEffect(() => {
    if (!boardExpanded) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') expandBoard(false);
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [boardExpanded]);
  const [bubbleHidden, hideBubble] = useState(false);
  const [repeats, repeatLine] = useState(0);
  const [building, setBuilding] = useState(false);
  const [footprints, keepFootprints] = useState<
    readonly import('@codeforge/runner').TrailPoint[]
  >([]);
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
  const [demoOpen, showDemo] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);
  const [highlight, setHighlight] = useState<{
    id: number;
    tiles: { x: number; y: number }[];
  }>();
  const lastFailedPlan = useRef<string | undefined>(undefined);
  const [localPython, setLocalPython] = useState(false);
  const eligible = !!mission?.ui.controls.includes('predict');
  const [hints, reveal] = useState(0),
    [failures, countFailure] = useState(0);

  const [turn, previewTurn] = useState<string>();
  const [ran, markRun] = useState(false);

  const receipt = useRef<{
    edited: boolean;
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
  const [showTimeline, setShowTimeline] = useState(false);
  const [editor, setEditor] = useState(() =>
    initialEditor(level.source, !!mission?.conditionBlocks?.length),
  );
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
  const explainMistake =
    coachingMode === 'manual' ||
    (coachingMode === 'auto' &&
      coaching?.source === source &&
      coaching.count >= 2);
  const invalid =
    blocks && (problems.length > 0 || !editor.h.doc.blocks.length);
  const [timeline, setTimeline] = useState<Timeline | null>(null);
  const [errors, setErrors] = useState<LangError[]>([]);
  const { state, progress, send, canvasClock } = usePlayback(
    timeline,
    !!mission,
  );
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const finished = state.status === 'finished',
    playing = state.status === 'playing';
  const shownMistake =
    explainMistake && !playing ? coaching?.picture : undefined;
  useLayoutEffect(() => {
    planRunning(playing);
    return () => planRunning(false);
  }, [playing]);

  const [previewWorld, setPreviewWorld] = useState(1);
  const frame = timeline?.frames[state.frameIndex];
  const worldNumber = shownMistake?.world ?? frame?.worldNumber ?? previewWorld;
  const definition = mission?.variants?.[worldNumber - 1] ?? level.definition;
  const initial = useMemo(
    () =>
      definition === level.definition ? level.initial : createWorld(definition),
    [definition, level],
  );
  const boardInitial = useMemo(
    () =>
      shownMistake
        ? { ...initial, ...shownMistake.contents, robot: shownMistake.robot }
        : initial,
    [initial, shownMistake],
  );
  const world = frame?.state ?? initial;
  const simulatePlan = useCallback(
    (p: import('@codeforge/runner').Prepared) =>
      mission?.notebook
        ? simulateNotebook(p, mission)
        : mission?.variants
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
    setBuilding(true);
    showMistake(false);
    if (timeline)
      keepFootprints(
        timeline.trail.filter(
          (p) =>
            p.frameIndex <= state.frameIndex &&
            (!worldNumber ||
              !frame?.worldNumber ||
              timeline.frames[p.frameIndex]?.worldNumber === worldNumber),
        ),
      );

    counted.current = false;
    setHighlight(undefined);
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
  }, [send, timeline, state.frameIndex, worldNumber, frame?.worldNumber]);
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
        if (action.type === 'PLAY' && mission.id === 'lab-03') teach('go');
        if (action.type === 'STEP_FORWARD' && mission.order === 6)
          teach('step');
        setBuilding(false);
        expandBoard(false);
        sound('go');
        markRun(true);
      }
      let run = timeline;
      if (!run && (action.type === 'PLAY' || action.type === 'STEP_FORWARD')) {
        if (mission?.notebook && editor.mode === 'text') {
          const converted = fromSource(source, nextId);
          if ('unsupported' in converted) {
            setModeNote(converted.unsupported);
            return;
          }
        }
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
        const reference =
          run.outcome.kind !== 'success' &&
          prepare(mission.referenceSolution, unlocks);
        const mistake =
          reference && reference.ok
            ? classify(
                run,
                simulate(
                  reference,
                  run.frames[run.frames.length - 1]!.state.definition,
                  { runToEnd: !!mission.variants || !!mission.notebook },
                ),
                source,
              )
            : undefined;
        const submission = {
          ...(mistake && { mistake }),
          levelId: mission.id,
          ...(run.failedWorld && { failedWorld: run.failedWorld }),
          ...(run.outcome.kind !== 'success' && {
            reason: stopReason(run, mission) ?? run.outcome.kind,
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
        receipt.current = {
          hints,
          source,
          claim,
          edited: coaching?.source !== source,
        };
        if (action.type === 'PLAY' && run.outcome.kind !== 'success')
          void claim();
      }
      const showCamera =
        mission &&
        action.type === 'PLAY' &&
        preference.boardView === 'auto' &&
        (building || picking) &&
        !motionQuery().matches;
      send(action, run, showCamera ? morphDuration : 0);
    },
    [
      timeline,
      source,
      coaching,
      simulatePlan,
      teach,
      send,
      invalid,
      unlocks,
      finished,
      mission,
      onAttempt,
      hints,
      editor.h.doc,
      editor.mode,
      eligible,
      predictionEnabled,
      building,
      picking,
      preference.boardView,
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
          'textarea,input,select,dialog,[role=tree],[role=dialog],[contenteditable=true]',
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
  const proceed = useNarratedAdvance(mission?.id);
  const bossExit = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(bossExit.current), []);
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
        if (!paid || receipt.current !== attempt) return;
        const finish = () => {
          if (receipt.current !== attempt) return;
          onSolved?.(
            size,
            attempt.hints > 0,
            paid,
            attempt.source,
            timeline.frames[timeline.frames.length - 1]!.state,
          );
        };
        // Payment is already saved. Give the last world time to light up
        // and Glitch time to leave before the campaign changes screens.
        if (mission.boss && !motionQuery().matches)
          bossExit.current = setTimeout(() => proceed(finish), 1350);
        else proceed(finish);
      });
    } else if (
      !watchingBug(mission.starterSource, attempt.source) &&
      lastFailedPlan.current !== attempt.source
    ) {
      lastFailedPlan.current = attempt.source;
      countFailure((n) => n + 1);
      if (attempt.edited) showMistake('auto');
    }
  }, [mission, timeline, onSolved, prediction, proceed]);
  const last = (timeline?.frames.length ?? 1) - 1;
  function nextHint() {
    if (!mission) return;
    const n = Math.min(hints + 1, 3);
    reveal(n);
    setHintOpen(true);
    if (n === 2 && timeline && timeline.outcome.kind !== 'success')
      send({ type: 'SEEK', index: timeline.frames.length - 1 }, timeline);
    if (n === 3 && hints < 3 && blocks) {
      const ref = fromSource(mission.referenceSolution, nextId);
      if ('doc' in ref && ref.doc.blocks[0]) {
        const first = ref.doc.blocks[0];
        const block = !isGroup(first)
          ? first
          : { ...first, body: first.body.slice(0, 1) };
        const tail = editor.h.doc.blocks.slice(
          editor.h.doc.blocks.length ? 1 : 0,
        );
        const definitions = [...(editor.h.doc.definitions ?? [])];
        for (const d of ref.doc.definitions ?? [])
          if (!definitions.some((existing) => existing.name === d.name))
            definitions.push(d);
        commit(
          record(editor.h, {
            ...(definitions.length && { definitions }),
            blocks: [block, ...tail],
          }),
        );
      }
    }
  }
  function pointAt(goal: Goal, stopped = false) {
    const tiles = targetTiles(world, goal);
    if (
      stopped &&
      !tiles.some((t) => t.x === world.robot.x && t.y === world.robot.y)
    )
      tiles.push(world.robot);
    setHighlight((v) => ({ id: (v?.id ?? 0) + 1, tiles }));
  }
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

  const battery =
    frame?.kind === 'action' &&
    frame.events.some((e) => e.type === 'picked_up' && e.item === 'battery');
  useEffect(() => {
    if (!mission || !playing || frame?.kind !== 'action') return;
    const failed = frame.state.failure;
    if (failed === 'bumped_wall') chirp('dizzy');
    else if (failed === 'fell_in_hole') chirp('worried');
    else if (battery) chirp('happy');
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
  const worried = Object.values(ahead).some(
    ([dx, dy]) => world.tiles[y + dy]?.[x + dx] === 'o',
  );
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
  const extendedFailure =
    !!mission?.bugKind &&
    failed &&
    entries(editor.h.doc).length > starterIds.size;
  const hintLine = mission
    ? hints === 0
      ? play.why
      : hints === 1
        ? mission.pattern
          ? message(play.hintChunk, {
              goal: message(nextRoute(world).line),
              number:
                frame?.loops.find((l) => l.total === mission.pattern?.count)
                  ?.index ?? 1,
            })
          : nextRoute(world).line
        : hints === 2
          ? levelText(mission, mission.hints[2].textKey)
          : play.starter
    : '';
  const line = hintOpen
    ? hintLine
    : (world.status === 'success' &&
      (mission?.bugKind ||
        (mission?.boss &&
          (!mission.variants || worldNumber === mission.variants.length)))
        ? play.grumble
        : playing && world.carrying
          ? play.strain
          : playing && worried
            ? play.careful
            : undefined) ||
      predictionLine ||
      (battery
        ? prompts.snack
        : mission?.bugKind
          ? bugInstructions[mission.bugKind]
          : mission?.id === 'lab-boss'
            ? play.firstBattery
            : lesson?.intro[0]);
  useEffect(() => {
    if (
      !mission ||
      playing ||
      hintOpen ||
      !line ||
      !matchMedia('(max-width:740px) and (orientation:portrait)').matches
    )
      return;
    let release: (() => void) | undefined;
    const timer = setTimeout(
      () => {
        release = afterReading(() => hideBubble(true));
      },
      Math.max(4800, message(line).length * 95),
    );
    return () => {
      clearTimeout(timer);
      release?.();
    };
  }, [line, hintOpen, mission, playing, repeats]);
  const pythonOpen = toggleCode ? codeVisible : localPython;
  const togglePython = () =>
    toggleCode ? toggleCode() : setLocalPython((v) => !v);
  const completedIds = useMemo(() => {
    const ids = new Set<string | undefined>();
    if (timeline)
      for (let i = 0; i < state.frameIndex; i++) {
        const span = timeline.frames[i]?.span;
        if (span) ids.add(compiled.map.byLine.get(span.line));
      }
    return ids;
  }, [compiled.map, timeline, state.frameIndex]);
  const bounds = useMemo(() => playableBounds(definition.map), [definition]);
  const hasRepeat = useMemo(
    () => entries(editor.h.doc).some((e) => e.block.type === 'repeat'),
    [editor.h.doc],
  );
  const seen = tips.split(',');
  function nextHand(): TutorialTip | undefined {
    if (!mission || playing || finished || shownMistake || hintOpen || demoOpen)
      return;
    if (
      blocks &&
      mission.bugKind &&
      editor.h.doc.blocks.length &&
      !seen.includes('edit')
    )
      return 'edit';
    if (blocks && mission.commands.includes('move') && !seen.includes('tray'))
      return 'tray';
    if (blocks && hasRepeat && !seen.includes('repeat')) return 'repeat';
    if (invalid) return;
    if (mission.id === 'lab-03' && !ran && !seen.includes('go')) return 'go';
    if (mission.order === 6 && !timeline && !seen.includes('step'))
      return 'step';
  }
  const hand = nextHand();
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
      data-play-screen={mission ? true : undefined}
      data-region={mission?.region}
      data-running={playing || undefined}
      data-coaching={shownMistake ? true : undefined}
      style={
        {
          '--min-board-height': (bounds.bottom - bounds.top + 1) * 28 + 'px',
        } as React.CSSProperties
      }
    >
      {demoOpen && mission && (
        <ShowMe
          level={mission}
          look={look}
          mode="manual"
          done={() => showDemo(false)}
        />
      )}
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
        <PlayHeader
          {...preference}
          title={mission.id === 'lab-boss' ? play.title : level.name}
          mission={mission}
          back={onBack}
          hints={hints}
          hint={() => {
            if (coaching?.picture) {
              showMistake(false);
              setHintOpen(true);
            } else nextHint();
          }}
          python={pythonOpen}
          onPython={blocks ? togglePython : undefined}
          muted={muted}
          onMute={onMute}
        />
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
        <section
          className="work-card board"
          data-expanded={boardExpanded || undefined}
          data-replay={(bubbleHidden && !hintOpen) || undefined}
          aria-labelledby="world-name"
        >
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
          {mission && (
            <Goals
              world={shownMistake ? boardInitial : world}
              audible={ran}
              failed={!!failed}
              point={pointAt}
            />
          )}
          {picking && (
            <div className="prediction-prompt prediction-choice">
              <span role="status">
                {message(englishCopy.whereWillIStopTapATile)}
              </span>
              <select
                aria-label={message(boardCopy.chooseAStoppingTile)}
                defaultValue=""
                onChange={(event) => {
                  const option = event.target.selectedIndex - 1;
                  if (option >= 0)
                    control(
                      { type: 'PLAY' },
                      {
                        x: option % world.tiles[0]!.length,
                        y: Math.floor(option / world.tiles[0]!.length),
                      },
                    );
                }}
              >
                <option value="" disabled>
                  {message(boardCopy.chooseAStoppingTile)}
                </option>
                {world.tiles.flatMap((row, y) =>
                  [...row].map((_, x) => (
                    <option key={y + ',' + x} value={y + ',' + x}>
                      {message(boardCopy.columnColRowRow, { col: x, row: y })}
                    </option>
                  )),
                )}
              </select>
            </div>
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
                    aria-label={message(grove.world, { number: i + 1 })}
                    aria-pressed={i + 1 === worldNumber}
                    aria-describedby={met ? 'world-completed' : undefined}
                    data-met={met}
                    disabled={playing}
                    onClick={() => {
                      reset();
                      keepFootprints([]);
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
            mistake={shownMistake}
            overviewControls={
              mission && !playing && !picking
                ? {
                    zoom: 'overview-zoom',
                    bolt:
                      bubbleHidden && !hintOpen && line
                        ? 'overview-bolt'
                        : undefined,
                  }
                : undefined
            }
            glitch={
              !!(mission?.boss || mission?.bugKind) &&
              (!ran || world.status === 'success')
            }
            hint={hintOpen ? hints : 0}
            mission={mission}
            footprints={footprints}
            view={
              mission
                ? preference.boardView === 'auto'
                  ? building || picking
                    ? 'simple'
                    : 'toy'
                  : preference.boardView
                : undefined
            }
            highlight={highlight}
            picking={picking}
            prediction={prediction}
            onPick={(p) => control({ type: 'PLAY' }, p)}
            look={look}
            mood={mission ? mood : undefined}
            turn={!playing ? turn : undefined}
            initial={boardInitial}
            timeline={timeline}
            index={state.frameIndex}
            progress={progress}
            canvasClock={canvasClock}
            playing={playing}
            finished={finished}
            announcement={
              shownMistake ? mistakeLine(shownMistake) : display(announcement)
            }
          />
          {mission && !playing && !picking && !shownMistake && (
            <div className="overview-actions">
              {bubbleHidden && !hintOpen && <SkipReading />}
              {bubbleHidden && !hintOpen && line && (
                <button
                  id="overview-bolt"
                  aria-label={message(play.bolt)}
                  onClick={() => {
                    stopReading();
                    hideBubble(false);
                    repeatLine((n) => n + 1);
                  }}
                >
                  <BlockIcon name="bolt" />
                  {message(play.bolt)}
                </button>
              )}
              <button
                id="overview-zoom"
                aria-label={message(
                  boardExpanded ? play.close : play.enlargeBoard,
                )}
                aria-expanded={boardExpanded}
                onClick={() => expandBoard(!boardExpanded)}
              >
                <BlockIcon name="grid" />
                {message(boardExpanded ? play.close : play.enlargeBoard)}
              </button>
            </div>
          )}
          {mission?.pattern && <PatternStrip level={mission} />}
          {predictionPrize && (
            <p className="prediction-prompt">
              {message(englishCopy.label1CrystalForPredictingTheStoppingTile)}
            </p>
          )}
          {mission &&
            !shownMistake &&
            line &&
            (!bubbleHidden || playing || hintOpen) &&
            (!failed || hintOpen) &&
            !picking && (
              <div className="board-message">
                <SpeechBubble
                  portrait={line === play.grumble ? <Gremlin /> : undefined}
                  silent={playing}
                  mood={mood}
                  lines={[line]}
                  look={look}
                />
                {hintOpen && (
                  <div className="hint-panel">
                    {coaching?.picture && (
                      <button
                        onClick={() => {
                          setHintOpen(false);
                          showMistake('manual');
                        }}
                      >
                        {message(play.why)}
                      </button>
                    )}
                    <button
                      onClick={() => {
                        if (playing) send({ type: 'PAUSE' });
                        showDemo(true);
                      }}
                    >
                      {message(play.demo)}
                    </button>
                    {hints < 3 && (
                      <button onClick={nextHint}>{message(play.next)}</button>
                    )}
                    <button onClick={() => setHintOpen(false)}>
                      {message(play.done)}
                    </button>
                  </div>
                )}
              </div>
            )}
          {mission && shownMistake && (
            <MistakeCard
              picture={shownMistake}
              retry={reset}
              hints={() => {
                showMistake(false);
                nextHint();
              }}
            />
          )}
          {mission && failed && !hintOpen && !shownMistake && (
            <div className="board-toast">
              {predictionLine && <small>{message(predictionLine)}</small>}
              {extendedFailure && <small>{message(play.swapTip)}</small>}
              <MissingGoal
                world={world}
                worldNumber={frame?.worldNumber}
                reason={timeline ? stopReason(timeline, mission) : undefined}
              />
              <button
                onClick={() => {
                  const g = checkGoals(definition, world).find(
                    (g) => !g.met,
                  )?.goal;
                  if (g) pointAt(g, true);
                }}
              >
                {message(play.show)}
              </button>
              <button
                onClick={() => {
                  reset();
                  setHintOpen(false);
                }}
              >
                {message(play.retry)}
              </button>
              {smaller && failures >= 3 && (
                <button
                  onClick={() => {
                    countFailure(0);
                    smaller();
                  }}
                >
                  {message(play.easier)}
                </button>
              )}
            </div>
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
        <div
          className="program-scroll"
          onClickCapture={(e) => {
            if (!playing && (e.target as Element).closest('.palette button')) {
              setBuilding(true);
              if (
                matchMedia('(max-width:740px) and (orientation:portrait)')
                  .matches
              )
                hideBubble(true);
            }
          }}
        >
          {mission?.starterSource && (
            <span
              className="hiding-glitch sr-only"
              aria-label={message(englishCopy.glitchIsHiding)}
              role="img"
            >
              <Gremlin />
            </span>
          )}
          {!mission && (
            <header className="work-heading">
              <div>
                <h1 ref={heading} tabIndex={-1}>
                  {message(englishCopy.workshop)}
                </h1>
                <p>{display(level.goal)}</p>
              </div>
              {picker}
            </header>
          )}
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
          {shownMistake && failed && smaller && failures >= 3 && (
            <button
              onClick={() => {
                countFailure(0);
                smaller();
              }}
            >
              {message(play.easier)}
            </button>
          )}
          {modeNote && (
            <p role="status" className="mode-note">
              {display(modeNote)}
            </p>
          )}
          {blocks && (
            <BlockEditor
              coachingBlock={shownMistake?.blockName}
              coachSlot={shownMistake?.kind === 'fixedCount'}
              callNumber={frame?.calls?.slice(-1)[0]?.number}
              callIds={
                frame && frame.kind !== 'end'
                  ? (frame.calls ?? []).flatMap(
                      (c) => compiled.map.byLine.get(c.span.line) ?? [],
                    )
                  : undefined
              }
              seenNotebookDone={seen.includes('notebookDone')}
              hand={hand}
              teach={teach}
              completedIds={completedIds}
              python={mission && pythonOpen ? compiled : undefined}
              writePython={
                mission?.notebook ? () => switchMode('text') : undefined
              }
              closePython={togglePython}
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
              ghost={[]}
              h={editor.h}
              commit={commit}
              nextId={nextId}
              options={options}
              extendPlan={
                mission && !longPlan ? () => allowLongPlan(true) : undefined
              }
              problems={problems}
              active={
                frame?.span
                  ? sourceToBlock(compiled.map, frame.span)
                  : undefined
              }
              failure={
                shownMistake
                  ? undefined
                  : (notes[0]?.text ??
                    (mission &&
                    hints >= 2 &&
                    finished &&
                    timeline?.outcome.kind === 'incomplete'
                      ? feedback.map((f) => feedbackText(f, 'blocks')).join(' ')
                      : undefined))
              }
            />
          )}
          {(!mission || !blocks) && (
            <div
              className={
                mission && blocks
                  ? 'mission-python'
                  : blocks
                    ? 'python-panel ' + (showPython ? 'open' : 'closed')
                    : 'text-panel'
              }
            >
              {mission && blocks && (
                <button onClick={togglePython}>{message(play.close)}</button>
              )}
              {mission?.notebook && !blocks && (
                <button onClick={() => switchMode('blocks')}>
                  <BlockIcon name="grid" />
                  {message(englishCopy.blocks)}
                </button>
              )}
              <CodePanel
                source={source}
                change={edit}
                playing={playing}
                readOnly={blocks}
                span={frame?.span}
                notes={shownMistake ? noNotes : notes}
              />
            </div>
          )}
        </div>
        <section
          className="work-card transport"
          aria-label={message(englishCopy.playbackControls)}
        >
          <div className="transport-row">
            {mission && blocks && (
              <button
                aria-label={message(blockCopy.undo)}
                disabled={!editor.h.past.length}
                onClick={() => commit(undo(editor.h))}
              >
                <BlockIcon name="reset" />
                <small>{message(blockCopy.undo)}</small>
              </button>
            )}
            {eligible && !playing && (
              <button
                className="with-caption"
                aria-pressed={!!predictionEnabled}
                onClick={() => {
                  ask(false);
                  mark(null);
                  togglePrediction?.();
                }}
              >
                <BlockIcon name="target" />
                <small>{message(play.guess)}</small>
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
                  onClick={() =>
                    playing ? reset() : control({ type: 'PLAY' })
                  }
                >
                  {playing ? message(play.stop) : message(englishCopy.gO)}
                  {hand === 'go' && <PointHand />}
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
            {visible('step') && (!mission || !playing) && (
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
                  className={mission ? 'with-caption' : undefined}
                  onClick={() => control({ type: 'STEP_FORWARD' })}
                  disabled={finished || invalid}
                >
                  <span aria-hidden="true">
                    <BlockIcon name="forward" />
                  </span>{' '}
                  {mission ? (
                    <small>{message(englishCopy.step)}</small>
                  ) : (
                    message(englishCopy.stepForward)
                  )}
                  {hand === 'step' && <PointHand />}
                </button>
              </>
            )}
            {mission && visible('speed') && playing && (
              <button
                className="with-caption"
                aria-label={message(play.speed) + ' ' + state.speed + '×'}
                onClick={() =>
                  send({ type: 'SET_SPEED', speed: state.speed === 1 ? 2 : 1 })
                }
              >
                <BlockIcon name="speed" />
                <small>
                  {message(actionCopy.speed)} {state.speed}×
                </small>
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
              {!mission && visible('speed') && (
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

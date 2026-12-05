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
import { message, type LangError } from '@codeforge/lang';
import {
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
const direction = { N: 'north', E: 'east', S: 'south', W: 'west' };
let serial = 0;
const nextId = () => 'b' + ++serial;
function initialEditor(source: string) {
  const result = fromSource(source, nextId);
  return {
    mode: 'doc' in result ? ('blocks' as const) : ('text' as const),
    h: history('doc' in result ? result.doc : { blocks: [] }),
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
function RunFinished({ onFinish }: { onFinish: () => void }) {
  useEffect(onFinish, [onFinish]);
  return null;
}
export function LevelPlayer({
  level,
  options,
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
    paid: Promise<import('@codeforge/content').Rewards | null>;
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
  useLayoutEffect(() => {planRunning(playing); return () => planRunning(false);}, [playing]);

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
      setModeNote('This world needs blocks from a later region');
      return;
    }
    const read = fromSource(editor.text, nextId);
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
      if (action.type === 'PLAY' && mission) {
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
        run = simulate(result, level.definition);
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
        action.type === 'PLAY' &&
        run &&
        mission &&
        onAttempt &&
        (finished || !receipt.current)
      ) {
        setSaveError('');
        if (run.outcome.kind !== 'success') {
          const reason =
            explain(run.outcome, level.definition)[0]?.messageKey ??
            'runtime_error';
          const n = reactionCounts.current.get(reason) ?? 0;
          chooseVariant(n);
          reactionCounts.current.set(reason, n + 1);
        }
        const submission = {
          levelId: mission.id,
          outcome: run.outcome.kind,
          size:
            run.outcome.kind === 'success'
              ? run.outcome.size
              : entries(editor.h.doc).length,
          hintsUsed: hints,
          source,
          readPython: !!codeVisible,
          predictionCorrect:
            !!tile &&
            run.frames[run.frames.length - 1]?.state.robot.x === tile.x &&
            run.frames[run.frames.length - 1]?.state.robot.y === tile.y,
        };
        receipt.current = {
          hints,
          source,
          paid: Promise.resolve()
            .then(() => onAttempt(submission))
            .catch((error: unknown) => {
              setSaveError(actionError(error));
              return null;
            }),
        };
      }
      send(action, run);
    },
    [
      timeline,
      source,
      level,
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
    if (prediction) {
      void attempt.paid.then((paid) => {
        if (receipt.current === attempt) showPrize(!!paid?.predictionCrystal);
      });
      const final = timeline.frames[timeline.frames.length - 1]!.state.robot;
      sayPrediction(
        final.x === prediction.x && final.y === prediction.y
          ? 'You read my plan like a computer!'
          : 'Let’s see where I really went!',
      );
    }
    if (timeline.outcome.kind === 'success') {
      const size = timeline.outcome.size;
      void attempt.paid.then((paid) => {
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
        if (prepared.ok) run = simulate(prepared, level.definition);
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
      ? read.doc.blocks
          .slice(0, mission.hints[3].lines)
          .map((b) => (b.type === 'command' ? b.name : ('repeat' as const)))
      : [];
  }, [mission, hints]);
  const { x, y, facing } = world.robot;
  const position = `Column ${x}, row ${y}, facing ${direction[facing]}.`;
  const announcement = finished
    ? feedback.map((f) => feedbackText(f, blocks ? 'blocks' : 'text')).join(' ')
    : errors.length
      ? notes.map((n) => 'Line ' + n.span.line + '. ' + n.text).join(' ')
      : state.status === 'paused'
        ? blocks
          ? mission
            ? 'Paused on this block.'
            : position
          : `Line ${frame?.span?.line ?? 1}. ${position}`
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
    ? [
        'Glitch hid a wrong block in my plan. Try changing one, not adding more!',
      ]
    : fold
      ? [
          fold === 'moves'
            ? "Six moves? That's a lot of blocks. Watch this!"
            : 'One repeat holds all six moves!',
        ]
      : predictionLine
        ? [predictionLine]
        : failed && mission?.bugKind
          ? [bugInstructions[mission.bugKind]]
          : failed
            ? [
                mission?.story
                  ? reactionKey === 'too_many_actions'
                    ? 'I kept going and going!'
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
      data-fold={fold}
    >
      {saveError && (
        <p className="save-notice" role="alert">
          {saveError}
        </p>
      )}
      {finished && <RunFinished onFinish={finishRun} />}
      {mission && (
        <header className="mission-bar">
          <button onClick={onBack}>
            {mission.kind === 'easier' ? 'Return to full mission' : 'Map'}
          </button>
          <h1 className="mission-name" ref={heading} tabIndex={-1}>
            {level.name}
          </h1>
          {codeAvailable && (
            <button
              className="mission-code"
              aria-pressed={!!codeVisible}
              onClick={toggleCode}
            >
              Code
            </button>
          )}

          <button onClick={onMute} aria-pressed={muted}>
            {muted ? 'Unmute' : 'Mute'}
          </button>
          <button
            className={failures === 2 && !hints ? 'hint-pulse' : undefined}
            onClick={() => {
              if (hints < 4) nextHint();
              document
                .querySelector('.hint-panel')
                ?.scrollIntoView({ block: 'nearest' });
            }}
          >
            {!hints ? 'Need a hint?' : hints < 4 ? 'Next hint' : 'Hints'}
          </button>
        </header>
      )}
      {mission && <div className="mission-goal">{level.goal}<Speaker text={level.goal} disabled={playing}/></div>}
      <div className="work-bar">
        <div className="bar-inner">
          <strong>
            <span aria-hidden="true" className="brand-icon">
              <BlockIcon name="power" />
            </span>{' '}
            CodeForge
          </strong>
          <button onClick={onBack}>
            <span aria-hidden="true">
              <BlockIcon name="back" />
            </span>{' '}
            Levels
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
              {level.name}
            </h2>
            <span className="meta">
              {world.tiles[0]?.length} × {world.tiles.length}
            </span>
          </div>
          {picking && (
            <p className="prediction-prompt" role="status">
              Where will I stop? Tap a tile!
            </p>
          )}
          <WorldView
            picking={picking}
            prediction={prediction}
            onPick={(p) => control({ type: 'PLAY' }, p)}
            look={look}
            mood={mission ? mood : undefined}
            turn={!playing ? turn : undefined}
            initial={level.initial}
            timeline={timeline}
            index={state.frameIndex}
            progress={progress}
            playing={playing}
            finished={finished}
            announcement={announcement}
          />
          {predictionPrize && (
            <p className="prediction-prompt">
              +1 crystal for predicting the stopping tile
            </p>
          )}
          {mission && <SpeechBubble silent={playing} mood={mood} lines={lines} look={look} />}
          {smaller && failures >= 2 && !declined && (
            <section className="smaller-offer">
              <strong>Want to practise on a smaller version first?</strong>
              <button
                onClick={() => {
                  decline(true);
                  smaller();
                }}
              >
                Try smaller version
              </button>
              <button onClick={() => decline(true)}>Keep my mission</button>
            </section>
          )}
          {!mission && finished && (
            <section className="feedback" aria-label="Run feedback">
              <span aria-hidden="true">
                {timeline?.outcome.kind === 'success' ? (
                  <BlockIcon name="check" />
                ) : (
                  '!'
                )}
              </span>
              <div>
                {feedback.map((f, i) => (
                  <p key={i}>{feedbackText(f, blocks ? 'blocks' : 'text')}</p>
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
                ({x}, {y}) · {direction[facing]}
              </span>
              <span>
                {world.actionsUsed}{' '}
                {world.actionsUsed === 1 ? 'action' : 'actions'}
              </span>
            </div>
          )}
        </section>
        <div className="program-scroll">
          <header className="work-heading">
            {mission?.starterSource && (
              <span className="hiding-glitch" aria-label="Glitch is hiding">
                <Gremlin />
              </span>
            )}
            <div>
              {!mission && (
                <h1 ref={heading} tabIndex={-1}>
                  Workshop
                </h1>
              )}
              <p>{level.goal}</p>
            </div>
            {picker}
          </header>
          {!mission && (
            <div className="mode-strip" role="group" aria-label="Editor mode">
              <button
                aria-pressed={blocks}
                onClick={() => switchMode('blocks')}
              >
                Blocks
              </button>
              <button aria-pressed={!blocks} onClick={() => switchMode('text')}>
                Text
              </button>
              {blocks && (
                <button
                  className="python-toggle"
                  aria-expanded={showPython}
                  onClick={() => setShowPython(!showPython)}
                >
                  {showPython ? 'Hide Python' : 'Show Python'}
                </button>
              )}
            </div>
          )}
          {modeNote && (
            <p role="status" className="mode-note">
              {modeNote}
            </p>
          )}
          {blocks && (
            <BlockEditor
              planAction={
                codeAvailable && (
                  <button
                    className="wide-code"
                    aria-pressed={!!codeVisible}
                    onClick={toggleCode}
                  >
                    Code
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
                    loop.index + ' of ' + loop.total,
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
                      Build my loop
                    </button>
                  </div>
                ) : (
                  mission &&
                  hints > 0 && (
                    <section className="hint-panel" aria-label="Hints"><Speaker disabled={playing}/>
                      <strong>
                        {mission.kind ? 'Try a plan with' : 'Solve it in'}{' '}
                        {mission.starTarget}{' '}
                        {mission.starTarget === 1 ? 'block' : 'blocks'}{' '}
                        {mission.kind ? '' : 'for a star.'}
                      </strong>
                      {hints === 1 && !mission.kind && (
                        <p>
                          Hints are free! The third star is for solving without
                          them.
                        </p>
                      )}
                      {hints > 1 && (
                        <div className="hint-chips">
                          {Array.from({ length: hints }, (_, i) => i + 1)
                            .filter((n) => n !== expanded)
                            .map((n) => (
                              <button key={n} onClick={() => expand(n)}>
                                Hint {n}
                              </button>
                            ))}
                        </div>
                      )}
                      {expanded === 1 && (
                        <p>{levelText(mission, mission.hints[0].textKey)}</p>
                      )}
                      {expanded === 2 && (
                        <p>
                          {finished
                            ? feedback
                                .map((f) => feedbackText(f, 'blocks'))
                                .join(' ')
                            : 'Run your blocks to see where Bolt stops.'}
                        </p>
                      )}
                      {expanded === 3 && (
                        <>
                          <p>{levelText(mission, mission.hints[2].textKey)}</p>
                          <ol
                            className="mini-blocks"
                            aria-label="Example blocks"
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
                            ? 'Tap a faded block to copy it.'
                            : 'Try choosing the first block yourself.'}
                        </p>
                      )}
                      {hints < 4 && (
                        <button
                          className={
                            failures === 2 && hints === 0
                              ? 'hint-pulse'
                              : undefined
                          }
                          onClick={nextHint}
                        >
                          {hints === 0 ? 'Need a hint?' : 'Next hint'}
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
        <section className="work-card transport" aria-label="Playback controls">
          {offerPrediction && (
            <p className="prediction-prompt">
              Want to guess where I’ll stop before I go?{' '}
              <button onClick={dismissOffer}>Got it</button>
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
                Predict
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
                  {playing ? 'Pause' : 'GO'}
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
                    {finished ? 'Replay' : timeline ? 'Play' : 'Run'}
                  </button>
                  <button
                    data-transport
                    onClick={() => control({ type: 'PAUSE' })}
                    disabled={!playing}
                  >
                    <span aria-hidden="true">
                      <BlockIcon name="pause" />
                    </span>{' '}
                    Pause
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
                    Step back
                  </button>
                )}
                <button
                  onClick={() => control({ type: 'STEP_FORWARD' })}
                  disabled={finished || invalid}
                >
                  <span aria-hidden="true">
                    <BlockIcon name="forward" />
                  </span>{' '}
                  {mission ? 'Step' : 'Step forward'}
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
                  More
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
                  Reset
                </button>
              )}
              {visible('speed') && (
                <label className="speed">
                  <span>
                    <BlockIcon name="power" /> Speed
                  </span>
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
                  Timeline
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
                <BlockIcon name="forward" /> Timeline
              </span>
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
          )}
        </section>
      </div>
    </main>
  );
}

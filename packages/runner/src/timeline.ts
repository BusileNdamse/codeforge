import {
  applyAction,
  checkGoals,
  createWorld,
  type Action,
  type FailureReason,
  type Goal,
  type Position,
  type WorldDefinition,
  type WorldEvent,
  type WorldState,
} from '@codeforge/engine';
import {
  createRun,
  type LangError,
  type CallSite,
  type LoopStack,
  type RunOptions,
  type Span,
} from '@codeforge/lang';
import { allCommands, byName, readQuery, type CommandName } from './commands';
import type { Prepared } from './prepare';
export type Frame = {
  readonly worldNumber?: number;
  readonly transition?: boolean;
  readonly calls?: readonly CallSite[];
  readonly loops: LoopStack;
  readonly index: number;
  readonly state: WorldState;
} & (
  | { readonly kind: 'statement'; readonly span: Span }
  | {
      readonly kind: 'action';
      readonly span: Span;
      readonly command: CommandName;
      readonly action: Action;
      readonly events: readonly WorldEvent[];
    }
  | {
      readonly kind: 'query';
      readonly span: Span;
      readonly command: CommandName;
      readonly answer: boolean;
    }
  | { readonly kind: 'end'; readonly span?: Span }
);
export type Outcome =
  | { kind: 'success'; actionsUsed: number; size: number }
  | {
      kind: 'world_failure';
      reason: FailureReason;
      exhaustedWhile?: true;
      span: Span;
      actionsUsed: number;
    }
  | { kind: 'incomplete'; unmetGoals: readonly Goal[]; actionsUsed: number }
  | { kind: 'runtime_error'; error: LangError; exhaustedWhile?: true };
export type TrailPoint = Position & { readonly frameIndex: number };
export interface Timeline {
  readonly variantResults?: readonly Outcome[];
  readonly failedWorld?: number;
  readonly frames: readonly Frame[];
  readonly outcome: Outcome;
  readonly trail: readonly TrailPoint[];
}
export type SimulateOptions = Pick<RunOptions, 'maxSteps' | 'maxCallDepth'> & {
  runToEnd?: boolean;
};
export function simulate(
  prepared: Prepared,
  world: WorldDefinition,
  options: SimulateOptions = {},
): Timeline {
  const run = createRun(prepared.program, {
    ...options,
    commands: allCommands,
  });
  let state = createWorld(world);
  const frames: Frame[] = [];
  const trail: TrailPoint[] = [
    { x: state.robot.x, y: state.robot.y, frameIndex: 0 },
  ];
  function end(
    outcome: Outcome,
    span = frames[frames.length - 1]?.span,
  ): Timeline {
    frames.push({
      loops: run.loops,
      ...(run.calls.length && { calls: run.calls }),
      index: frames.length,
      kind: 'end',
      state,
      ...(span && { span }),
    });
    return { frames, outcome, trail };
  }
  let reply: boolean | undefined;
  for (;;) {
    const step = run.next(reply);
    reply = undefined;
    const index = frames.length;
    switch (step.kind) {
      case 'done':
        if (options.runToEnd && checkGoals(world, state).every((g) => g.met))
          return end({
            kind: 'success',
            size: prepared.size,
            actionsUsed: state.actionsUsed,
          });
        return end({
          kind: 'incomplete',
          unmetGoals: checkGoals(world, state)
            .filter((g) => !g.met)
            .map((g) => g.goal),
          actionsUsed: state.actionsUsed,
        });
      case 'error':
        return end(
          {
            kind: 'runtime_error',
            error: step.error,
            ...(run.inWhile &&
              step.error.messageKey === 'too_many_steps' && {
                exhaustedWhile: true,
              }),
          },
          step.error.span,
        );
      case 'statement':
        frames.push({
          loops: run.loops,
          ...(run.calls.length && { calls: run.calls }),
          index,
          kind: 'statement',
          span: step.span,
          state,
        });
        break;
      case 'command': {
        // The interpreter only yields host calls from the same command table.
        const command = byName.get(step.name)!;
        const { span } = step;
        if (command.kind === 'query') {
          reply = readQuery(command, state);
          frames.push({
            loops: run.loops,
            ...(run.calls.length && { calls: run.calls }),
            index,
            kind: 'query',
            command: command.name,
            span,
            state,
            answer: reply,
          });
          break;
        }
        const previous = state.robot;
        const result = applyAction(
          options.runToEnd && state.status === 'success'
            ? { ...state, status: 'running' }
            : state,
          command.mapping,
        );
        state = result.state;
        frames.push({
          index,
          loops: run.loops,
          ...(run.calls.length && { calls: run.calls }),
          kind: 'action',
          command: command.name,
          action: command.mapping,
          span,
          state,
          events: result.events,
        });
        if (previous.x !== state.robot.x || previous.y !== state.robot.y)
          trail.push({ x: state.robot.x, y: state.robot.y, frameIndex: index });
        if (state.failure)
          return end(
            {
              kind: 'world_failure',
              reason: state.failure,
              ...(run.inWhile &&
                state.failure === 'too_many_actions' && {
                  exhaustedWhile: true,
                }),
              span,
              actionsUsed: state.actionsUsed,
            },
            span,
          );
        if (!options.runToEnd && state.status === 'success')
          return end(
            {
              kind: 'success',
              size: prepared.size,
              actionsUsed: state.actionsUsed,
            },
            span,
          );
        break;
      }
    }
  }
}

// World numbers match the one-based labels in the player and exported attempts.
export function simulateVariants(
  prepared: Prepared,
  worlds: readonly WorldDefinition[],
  options: SimulateOptions = {},
  evaluate: (run: Timeline) => Timeline = (run) => run,
): Timeline {
  if (!worlds.length || worlds.length > 4)
    throw new RangeError('Expected one to four worlds');
  const frames: Frame[] = [],
    trail: TrailPoint[] = [],
    variantResults: Outcome[] = [];
  let failedWorld: number | undefined;
  let actionsUsed = 0;
  for (const [i, world] of worlds.entries()) {
    const run = evaluate(
      simulate(prepared, world, { runToEnd: true, ...options }),
    );
    const offset = frames.length;
    const worldNumber = i + 1;
    variantResults.push(run.outcome);
    if (failedWorld !== undefined) continue;
    if (run.outcome.kind === 'success') actionsUsed += run.outcome.actionsUsed;
    else failedWorld = worldNumber;
    for (const frame of run.frames)
      frames.push({
        ...frame,
        index: offset + frame.index,
        worldNumber,
        ...(frame.kind === 'end' &&
          run.outcome.kind === 'success' &&
          i < worlds.length - 1 && { transition: true }),
      });
    for (const point of run.trail)
      trail.push({ ...point, frameIndex: point.frameIndex + offset });
  }
  return {
    frames,
    trail,
    variantResults,
    ...(failedWorld && { failedWorld }),
    outcome: failedWorld
      ? variantResults[failedWorld - 1]!
      : { kind: 'success', actionsUsed, size: prepared.size },
  };
}

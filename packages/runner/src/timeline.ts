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
  type LoopStack,
  type RunOptions,
  type Span,
} from '@codeforge/lang';
import { allCommands, byName, readQuery, type CommandName } from './commands';
import type { Prepared } from './prepare';
export type Frame = {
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
      span: Span;
      actionsUsed: number;
    }
  | { kind: 'incomplete'; unmetGoals: readonly Goal[]; actionsUsed: number }
  | { kind: 'runtime_error'; error: LangError };
export type TrailPoint = Position & { readonly frameIndex: number };
export interface Timeline {
  readonly frames: readonly Frame[];
  readonly outcome: Outcome;
  readonly trail: readonly TrailPoint[];
}
export type SimulateOptions = Pick<RunOptions, 'maxSteps' | 'maxCallDepth'>;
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
        return end({
          kind: 'incomplete',
          unmetGoals: checkGoals(world, state)
            .filter((g) => !g.met)
            .map((g) => g.goal),
          actionsUsed: state.actionsUsed,
        });
      case 'error':
        return end(
          { kind: 'runtime_error', error: step.error },
          step.error.span,
        );
      case 'statement':
        frames.push({
          loops: run.loops,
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
        const result = applyAction(state, command.mapping);
        state = result.state;
        frames.push({
          index,
          loops: run.loops,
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
              span,
              actionsUsed: state.actionsUsed,
            },
            span,
          );
        if (state.status === 'success')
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

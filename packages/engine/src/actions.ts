import type { Facing, Position, WorldDefinition } from './definition';
import {
  ahead,
  checkGoals,
  createWorld,
  obstacle,
  sameTile,
  type Action,
  type FailureReason,
  type ItemKind,
  type WorldState,
} from './world';

type EventPayload =
  | { type: 'moved'; from: Position; to: Position }
  | { type: 'turned'; from: Facing; to: Facing }
  | { type: 'picked_up'; item: ItemKind; at: Position }
  | { type: 'dropped'; item: 'crate'; at: Position }
  | { type: 'waved'; at: Position }
  | { type: 'failed'; reason: FailureReason; at: Position; actionIndex: number }
  | { type: 'goal_met'; goalIndex: number }
  | { type: 'level_complete'; actionsUsed: number };
export type WorldEvent = Readonly<EventPayload & { seq: number }>;
export interface ActionResult {
  readonly state: WorldState;
  readonly events: readonly WorldEvent[];
}
const left = { N: 'W', W: 'S', S: 'E', E: 'N' } as const;
const right = { N: 'E', E: 'S', S: 'W', W: 'N' } as const;
type Change = { state: WorldState; event: EventPayload };
function perform(
  state: WorldState,
  action: Action,
  at: Position,
): Change | FailureReason {
  const item = state.items.find((candidate) => sameTile(candidate, at));
  switch (action) {
    case 'move_forward': {
      const to = ahead(state.robot);
      const blocked = obstacle(state, to);
      return (
        blocked ?? {
          state: { ...state, robot: { ...to, facing: state.robot.facing } },
          event: { type: 'moved', from: at, to },
        }
      );
    }
    case 'turn_left':
    case 'turn_right': {
      const from = state.robot.facing;
      const to = (action === 'turn_left' ? left : right)[from];
      return {
        state: { ...state, robot: { ...state.robot, facing: to } },
        event: { type: 'turned', from, to },
      };
    }
    case 'pick_up': {
      if (!item) return 'nothing_to_pick_up';
      if (item.kind === 'crate' && state.carrying) return 'hands_full';
      const cargo =
        item.kind === 'crate'
          ? { carrying: 'crate' as const }
          : { batteriesCollected: state.batteriesCollected + 1 };
      return {
        state: {
          ...state,
          ...cargo,
          items: state.items.filter((candidate) => candidate !== item),
        },
        event: { type: 'picked_up', item: item.kind, at },
      };
    }
    case 'drop':
      if (!state.carrying) return 'nothing_to_drop';
      if (item) return 'tile_occupied';
      return {
        state: {
          ...state,
          carrying: null,
          items: [...state.items, { ...at, kind: 'crate' }],
        },
        event: { type: 'dropped', item: 'crate', at },
      };
    case 'wave':
      return {
        state: { ...state, wavedAt: [...state.wavedAt, at] },
        event: { type: 'waved', at },
      };
  }
}
export function applyAction(state: WorldState, action: Action): ActionResult {
  if (state.status !== 'running') return { state, events: [] };
  const actionsUsed = state.actionsUsed + 1;
  const at = { x: state.robot.x, y: state.robot.y };
  const change =
    actionsUsed > state.definition.maxActions
      ? 'too_many_actions'
      : perform(state, action, at);
  const events: WorldEvent[] = [];
  function emit(payload: EventPayload) {
    events.push({ ...payload, seq: state.eventCount + events.length + 1 });
  }
  if (typeof change === 'string') {
    const robot =
      change === 'fell_in_hole'
        ? { ...state.robot, ...ahead(state.robot) }
        : state.robot;
    emit({
      type: 'failed',
      reason: change,
      at: { x: robot.x, y: robot.y },
      actionIndex: state.actionsUsed,
    });
    return {
      state: {
        ...state,
        actionsUsed,
        status: 'failure',
        robot,
        failure: change,
        eventCount: state.eventCount + events.length,
      },
      events,
    };
  }
  emit(change.event);
  const previous = checkGoals(state.definition, state);
  const goals = checkGoals(state.definition, change.state);
  goals.forEach(({ met }, goalIndex) => {
    if (met && !previous[goalIndex]?.met) emit({ type: 'goal_met', goalIndex });
  });
  const status = goals.every((result) => result.met) ? 'success' : 'running';
  if (status === 'success') emit({ type: 'level_complete', actionsUsed });
  return {
    state: {
      ...change.state,
      actionsUsed,
      status,
      eventCount: state.eventCount + events.length,
    },
    events,
  };
}
export interface RunResult {
  readonly outcome: 'incomplete' | 'success' | 'failure';
  readonly failure?: FailureReason;
  readonly actionsUsed: number;
  readonly states: readonly WorldState[];
  readonly events: readonly WorldEvent[];
}
export function runActions(
  definition: WorldDefinition,
  actions: readonly Action[],
): RunResult {
  let state = createWorld(definition);
  const states = [state];
  const events: WorldEvent[] = [];
  for (const action of actions) {
    if (state.status !== 'running') break;
    const step = applyAction(state, action);
    state = step.state;
    states.push(state);
    events.push(...step.events);
  }
  return {
    states,
    events,
    actionsUsed: state.actionsUsed,
    outcome: state.status === 'running' ? 'incomplete' : state.status,
    ...(state.failure && { failure: state.failure }),
  };
}

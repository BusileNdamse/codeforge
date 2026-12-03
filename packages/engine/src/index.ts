export const ENGINE_VERSION = '0.1.0';
export interface Grid {
  readonly width: number;
  readonly height: number;
  readonly cells: readonly (readonly null[])[];
}
export function createGrid(width: number, height: number): Grid {
  if (
    ![width, height].every((size) => Number.isSafeInteger(size) && size > 0)
  ) {
    throw new RangeError('Grid dimensions must be positive integers.');
  }
  return {
    width,
    height,
    cells: Array.from({ length: height }, () =>
      Array.from({ length: width }, () => null),
    ),
  };
}

export {
  worldSchema,
  parseWorld,
  type WorldDefinition,
  type Goal,
  type Robot,
  type Facing,
  type Position,
  type ValidationIssue,
} from './definition';
export {
  createWorld,
  checkGoals,
  renderAscii,
  pathClear,
  onItem,
  atGoalTile,
  carrying,
  type WorldState,
  type Action,
  type ItemKind,
  type GridItem,
  type FailureReason,
  type GoalResult,
} from './world';
export {
  applyAction,
  runActions,
  type ActionResult,
  type RunResult,
  type WorldEvent,
} from './actions';

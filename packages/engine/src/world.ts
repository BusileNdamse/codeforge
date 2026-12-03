import type {
  Facing,
  Goal,
  Position,
  Robot,
  WorldDefinition,
} from './definition';

export type ItemKind = 'battery' | 'crate';
export type GridItem = Position & { readonly kind: ItemKind };
export type Action =
  'move_forward' | 'turn_left' | 'turn_right' | 'pick_up' | 'drop' | 'wave';
export type FailureReason =
  | 'bumped_wall'
  | 'left_the_map'
  | 'fell_in_hole'
  | 'nothing_to_pick_up'
  | 'hands_full'
  | 'nothing_to_drop'
  | 'tile_occupied'
  | 'too_many_actions';
export interface WorldState {
  readonly definition: WorldDefinition;
  readonly tiles: readonly string[];
  readonly robot: Robot;
  readonly items: readonly GridItem[];
  readonly carrying: 'crate' | null;
  readonly batteriesCollected: number;
  readonly wavedAt: readonly Position[];
  readonly actionsUsed: number;
  readonly status: 'running' | 'success' | 'failure';
  readonly failure?: FailureReason;
  readonly eventCount: number;
}
export function createWorld(definition: WorldDefinition): WorldState {
  const items: GridItem[] = [];
  definition.map.forEach((row, y) =>
    Array.from(row).forEach((cell, x) => {
      if (cell === 'b' || cell === 'c')
        items.push({ x, y, kind: cell === 'b' ? 'battery' : 'crate' });
    }),
  );
  return {
    definition,
    tiles: definition.map.map((row) => row.replace(/[bc]/gu, '.')),
    robot: definition.robot,
    items,
    carrying: null,
    batteriesCollected: 0,
    wavedAt: [],
    actionsUsed: 0,
    status: 'running',
    eventCount: 0,
  };
}
export function sameTile(a: Position, b: Position) {
  return a.x === b.x && a.y === b.y;
}
const offsets = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] } as const;
export function ahead(robot: Robot): Position {
  const [dx, dy] = offsets[robot.facing];
  return { x: robot.x + dx, y: robot.y + dy };
}
export function obstacle(state: WorldState, at: Position) {
  switch (state.tiles[at.y]?.[at.x]) {
    case undefined:
      return 'left_the_map';
    case '#':
      return 'bumped_wall';
    case 'o':
      return 'fell_in_hole';
    default:
      return null;
  }
}
export function pathClear(state: WorldState): boolean {
  return obstacle(state, ahead(state.robot)) === null;
}
export function onItem(state: WorldState, kind: ItemKind): boolean {
  return state.items.some(
    (item) => item.kind === kind && sameTile(item, state.robot),
  );
}
export function carrying(state: WorldState): boolean {
  return state.carrying !== null;
}
export function atGoalTile(
  definition: WorldDefinition,
  state: WorldState,
): boolean {
  return definition.goals.some(
    (goal) =>
      (goal.type === 'reach' || goal.type === 'wave') &&
      goal.x === state.robot.x &&
      goal.y === state.robot.y,
  );
}
export interface GoalResult {
  readonly goal: Goal;
  readonly met: boolean;
}
function met(goal: Goal, state: WorldState): boolean {
  switch (goal.type) {
    case 'reach':
      return sameTile(state.robot, goal);
    case 'wave':
      return state.wavedAt.some(
        (at) => goal.x === undefined || (goal.x === at.x && goal.y === at.y),
      );
    case 'collect_all_batteries':
      return !state.items.some((item) => item.kind === 'battery');
    case 'deliver_all_crates':
      return (
        !carrying(state) &&
        state.items.every(
          (item) =>
            item.kind !== 'crate' || state.tiles[item.y]?.[item.x] === 'P',
        )
      );
  }
}
export function checkGoals(
  definition: WorldDefinition,
  state: WorldState,
): readonly GoalResult[] {
  return definition.goals.map((goal) => ({ goal, met: met(goal, state) }));
}
const arrows: Record<Facing, string> = { N: '^', E: '>', S: 'v', W: '<' };
export function renderAscii(state: WorldState): string {
  const rows = state.tiles.map((row) => Array.from(row));
  // Positions originate in the validated map and every move is bounds-checked.
  for (const { x, y, kind } of state.items)
    rows[y]![x] = kind === 'battery' ? 'b' : 'c';
  rows[state.robot.y]![state.robot.x] = arrows[state.robot.facing];
  const lines = rows.map((row) => row.join(''));
  const under: string[] = [];
  const item = state.items.find((item) => sameTile(item, state.robot));
  if (item) under.push(item.kind);
  if (state.tiles[state.robot.y]?.[state.robot.x] === 'P') under.push('pad');
  if (under.length) lines.push('Bolt is on: ' + under.join(', '));
  return lines.join('\n');
}

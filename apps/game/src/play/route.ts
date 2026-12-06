import { checkGoals, type Position, type WorldState } from '@codeforge/engine';
import copy from '../i18n/english/Play.json';

const neighbors = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
] as const;

export function nextRoute(state: WorldState, waypoint?: Position) {
  const unmet = checkGoals(state.definition, state)
    .filter((g) => !g.met)
    .map((g) => g.goal);
  const kind = (
    ['collect_all_batteries', 'deliver_all_crates', 'wave', 'reach'] as const
  ).find((type) => unmet.some((g) => g.type === type));
  const goal = unmet.find((g) => g.type === kind);
  const start =
    state.failure === 'fell_in_hole' ? state.definition.robot : state.robot;
  const targets: Position[] = [];
  let line = copy.light;
  if (goal?.type === 'collect_all_batteries') {
    targets.push(...state.items.filter((i) => i.kind === 'battery'));
    line = state.batteriesCollected ? copy.nextBattery : copy.firstBattery;
  }
  if (goal?.type === 'deliver_all_crates') {
    if (state.carrying) {
      state.tiles.forEach((row, y) =>
        [...row].forEach((c, x) => {
          if (c === 'P' && !state.items.some((i) => i.x === x && i.y === y))
            targets.push({ x, y });
        }),
      );
      line = copy.toStripes;
    } else {
      targets.push(
        ...state.items.filter(
          (i) => i.kind === 'crate' && state.tiles[i.y]?.[i.x] !== 'P',
        ),
      );
      line = copy.getBox;
    }
  }
  if (goal?.type === 'wave' || goal?.type === 'reach') {
    targets.push({ x: goal.x ?? start.x, y: goal.y ?? start.y });
    line =
      goal.type === 'reach'
        ? copy.light
        : goal.x === undefined
          ? copy.wave
          : copy.ring;
  }
  if (waypoint) targets.splice(0, targets.length, waypoint);
  if (!targets.length) return { path: [] as Position[], target: start, line };
  const width = state.tiles[0]!.length;
  const queue: Position[] = [start],
    parents = [-1],
    seen = new Set([start.y * width + start.x]);
  for (let n = 0; n < queue.length; n++) {
    const p = queue[n]!;
    if (targets.some((t) => p.x === t.x && p.y === t.y)) {
      const path: Position[] = [];
      for (let i = n; i >= 0; i = parents[i]!) path.push(queue[i]!);
      return { path: path.reverse(), target: p, line };
    }
    for (const [dx, dy] of neighbors) {
      const x = p.x + dx,
        y = p.y + dy,
        tile = state.tiles[y]?.[x],
        id = y * width + x;
      if (tile && tile !== '#' && tile !== 'o' && !seen.has(id)) {
        queue.push({ x, y });
        parents.push(n);
        seen.add(id);
      }
    }
  }
  return { path: [] as Position[], target: start, line };
}

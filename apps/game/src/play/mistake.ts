import { createWorld } from '@codeforge/engine';
import type { Action, Position, Robot, WorldState } from '@codeforge/engine';
import type { Frame, Timeline } from '@codeforge/runner';
import { notebookVisits } from './notebook';
import { nextRoute } from './route';

type ActionFrame = Extract<Frame, { kind: 'action' }>;
type Sensor = Extract<Frame, { kind: 'query' }>['command'];
export type MistakeKind =
  | 'turn'
  | 'short'
  | 'long'
  | 'wall'
  | 'hole'
  | 'repeatCount'
  | 'repeatBody'
  | 'grab'
  | 'drop'
  | 'sensor'
  | 'while'
  | 'madeBody'
  | 'madeCount'
  | 'madePlace'
  | 'wrongNumber'
  | 'fixedCount';
export interface Mistake {
  kind: MistakeKind;
  contents?: Pick<
    WorldState,
    'items' | 'carrying' | 'batteriesCollected' | 'wavedAt'
  >;
  blockName?: string;
  uses?: number;
  robot: Robot;
  target: Position;
  path: Position[];
  world: number;
  step: number;
  blocks?: Action[];
  expectedStops?: (Position & { number: number })[];
  marks?: (Position & { number: number })[];
  turn?: 'turn_left' | 'turn_right';
  sensor?: { command: Sensor; answer: boolean };
}
export interface CoachingHistory {
  source: string;
  kind?: MistakeKind;
  count: number;
  occurrences?: Partial<Record<MistakeKind, number>>;
  picture?: Mistake;
}
export function observe(
  previous: CoachingHistory | undefined,
  source: string,
  mistake?: Mistake,
): CoachingHistory {
  if (previous?.source === source) return previous;
  const occurrences = { ...previous?.occurrences };
  const count = mistake ? (occurrences[mistake.kind] ?? 0) + 1 : 0;
  if (mistake) occurrences[mistake.kind] = count;
  return {
    source,
    count,
    occurrences,
    ...(previous?.picture && { picture: previous.picture }),
    ...(mistake && { kind: mistake.kind }),
    ...(mistake && count >= 2 && { picture: mistake }),
  };
}
const same = (a: Position, b: Position) => a.x === b.x && a.y === b.y;
const ahead = (r: Robot) => ({
  x: r.x + Number(r.facing === 'E') - Number(r.facing === 'W'),
  y: r.y + Number(r.facing === 'S') - Number(r.facing === 'N'),
});
const actions = (frames: readonly Frame[]) =>
  frames.filter((f): f is ActionFrame => f.kind === 'action');

// Compare executed actions in the same world. A different successful route never needs coaching.
export function classify(
  run: Timeline,
  reference: Timeline,
  source: string,
): Mistake | undefined {
  if (run.outcome.kind === 'success') return;
  const world = run.failedWorld ?? 1;
  const frames = run.frames.filter(
    (f) => (f.worldNumber ?? 1) === world && !f.transition,
  );
  const actual = actions(frames),
    expected = actions(reference.frames);
  const end = frames[frames.length - 1]?.state;
  if (!end) return;
  const route = nextRoute(end);
  const start = end.definition.robot;
  function picture(
    kind: MistakeKind,
    state: WorldState,
    path: Position[] = route.path,
  ): Mistake {
    return {
      kind,
      robot: state.robot,
      contents: {
        items: state.items,
        carrying: state.carrying,
        batteriesCollected: state.batteriesCollected,
        wavedAt: state.wavedAt,
      },
      target: route.target,
      path,
      world,
      step: state.actionsUsed,
    };
  }
  const index = actual.findIndex((a, i) => a.action !== expected[i]?.action);
  const divergence = index < 0 ? actual.length : index;
  const here = actual[divergence],
    want = expected[divergence];
  const initial = createWorld(end.definition);
  const before = actual[divergence - 1]?.state ?? initial;
  const intended = notebookVisits(reference.frames);
  if (intended.length) {
    const all = notebookVisits(frames);
    const lines = source.split('\n');
    const numbered = intended.filter((v) => v.number !== undefined);
    for (const [i, v] of all
      .filter((visit) => visit.number !== undefined)
      .entries()) {
      const wanted = numbered[i];
      if (!wanted) break;
      const ranges = [...v.lines]
        .map((line) => lines[line - 1]?.trim())
        .filter((s) => s?.startsWith('for '));
      const fixed =
        ranges.length > 0 &&
        ranges.every((s) => /^for \w+ in range\(\d+\):/.test(s ?? ''));
      if (v.number === wanted.number && !fixed) continue;
      const tiles = (trace: readonly Frame[], from: number, to: number) =>
        trace
          .filter(
            (f) =>
              f.kind === 'action' &&
              f.command === 'move' &&
              f.index >= from &&
              f.index <= to,
          )
          .map((f, j) => ({ ...f.state.robot, number: j + 1 }));
      return {
        ...picture(fixed ? 'fixedCount' : 'wrongNumber', v.state, []),
        blockName: v.name,
        marks: tiles(frames, v.first, v.last),
        expectedStops: tiles(reference.frames, wanted.first, wanted.last),
        target: wanted.state.robot,
      };
    }
    const name =
      here?.calls?.slice(-1)[0]?.name ??
      all.find((v) => v.name === intended[0]?.name)?.name ??
      all[0]?.name;
    const visits = all.filter((v) => v.name === name);
    const marks = visits.map((v, i) => ({ ...v.state.robot, number: i + 1 }));
    for (const [i, v] of visits.entries()) {
      const target = intended[i];
      if (!target) break;
      if (
        !same(v.state.robot, target.state.robot) ||
        v.state.robot.facing !== target.state.robot.facing
      )
        return {
          ...picture('madePlace', v.state, []),
          blockName: v.name,
          target: v.state.robot,
        };
      if (v.commands.join() !== target.commands.join()) {
        const sites = source
          .split('\n')
          .filter((line) => line.trim() === v.name + '()').length;
        return {
          ...picture('madeBody', v.state, []),
          blockName: v.name,
          uses: Math.max(sites, visits.filter((s) => s.name === v.name).length),
          target: v.state.robot,
        };
      }
    }
    return {
      ...picture('madeCount', end, []),
      blockName: name ?? intended[0]!.name,
      marks,
      expectedStops: intended.map((v, i) => ({
        ...v.state.robot,
        number: i + 1,
      })),
      target:
        intended[Math.min(visits.length, intended.length - 1)]!.state.robot,
    };
  }
  const query = frames
    .filter(
      (f): f is Extract<Frame, { kind: 'query' }> =>
        f.kind === 'query' && (!here || f.index < here.index),
    )
    .pop();
  const divergenceIndex = here?.index ?? frames[frames.length - 1]!.index;
  const branchDecision =
    query &&
    !frames.some(
      (f) =>
        f.index > query.index &&
        f.index < divergenceIndex &&
        f.kind === 'action',
    );
  if (query && branchDecision) {
    const line = source.split('\n')[query.span.line - 1] ?? '';
    return {
      ...picture(/\bwhile\b/.test(line) ? 'while' : 'sensor', query.state),
      sensor: { command: query.command, answer: query.answer },
      target:
        query.command === 'path_clear'
          ? ahead(query.state.robot)
          : query.state.robot,
    };
  }
  const differentCount = actual.find((a, i) =>
    a.loops.some(
      (loop, j) =>
        expected[i]?.loops[j] && loop.total !== expected[i]?.loops[j]?.total,
    ),
  );
  if (differentCount) {
    const depth = differentCount.loops.findIndex(
      (l, j) =>
        expected[actual.indexOf(differentCount)]?.loops[j]?.total !== l.total,
    );
    const loop = differentCount.loops[depth]!;
    const passes = actual.filter(
      (a) => a.loops[depth]?.span.line === loop.span.line,
    );
    const marks = passes
      .filter(
        (f, i) => f.loops[depth]?.index !== passes[i + 1]?.loops[depth]?.index,
      )
      .map((f) => ({ ...f.state.robot, number: f.loops[depth]!.index }));
    return {
      ...picture(
        'repeatCount',
        end,
        passes.map((a) => a.state.robot),
      ),
      marks,
      expectedStops: expected
        .filter(
          (f) =>
            f.loops[depth]?.span.line ===
              expected[actual.indexOf(differentCount)]?.loops[depth]?.span
                .line && f.loops[depth],
        )
        .filter(
          (f, i, pass) =>
            f.loops[depth]!.index !== pass[i + 1]?.loops[depth]?.index,
        )
        .map((f) => ({ ...f.state.robot, number: f.loops[depth]!.index })),
    };
  }
  if (
    want &&
    here &&
    (want.action === 'turn_left' || want.action === 'turn_right') &&
    (here.action === 'turn_left' || here.action === 'turn_right') &&
    same(before.robot, want.state.robot)
  )
    return { ...picture('turn', before), turn: want.action };
  const chunk = here?.loops[0] ?? want?.loops[0];
  if (
    chunk &&
    (here?.loops.length || actual.some((f) => f.loops.length)) &&
    want
  ) {
    const pass = expected.filter(
      (a) =>
        a.loops[0]?.span.line === want.loops[0]?.span.line &&
        a.loops[0]?.index === want.loops[0]?.index &&
        a.loops.length,
    );
    if (pass.length)
      return {
        ...picture(
          'repeatBody',
          before,
          pass.map((f) => f.state.robot),
        ),
        blocks: pass.map((f) => f.action),
      };
  }
  const last = actual[actual.length - 1];
  const inventory =
    want?.action === 'pick_up' || want?.action === 'drop'
      ? want.action
      : last?.state.failure &&
          [
            'nothing_to_drop',
            'nothing_to_pick_up',
            'hands_full',
            'tile_occupied',
          ].includes(last.state.failure)
        ? last.action
        : undefined;
  const passedItem =
    here?.action === 'move_forward' &&
    want?.action === 'pick_up' &&
    !end.failure &&
    !same(end.robot, route.target) &&
    same(before.robot, route.target);
  if (!passedItem && (inventory === 'pick_up' || inventory === 'drop'))
    return {
      ...picture(inventory === 'pick_up' ? 'grab' : 'drop', before),
      target: want?.state.robot ?? route.target,
    };
  if (
    end.failure === 'fell_in_hole' ||
    end.failure === 'bumped_wall' ||
    end.failure === 'left_the_map'
  ) {
    const safe = actual[actual.length - 2]?.state ?? initial;
    return {
      ...picture(
        end.failure === 'fell_in_hole' ? 'hole' : 'wall',
        safe,
        nextRoute(safe).path,
      ),
      target: ahead(safe.robot),
      step: end.actionsUsed,
    };
  }
  const walked = [
    start,
    ...actual
      .filter((a) => a.action === 'move_forward')
      .map((a) => a.state.robot),
  ];
  if (route.path.length > 1 || walked.some((p) => same(p, route.target))) {
    const passed =
      walked.slice(0, -1).some((p) => same(p, route.target)) &&
      !same(end.robot, route.target);
    if (!passed && route.path.length <= 1) return;
    return {
      ...picture(passed ? 'long' : 'short', end, walked),
      marks: (passed ? [] : route.path)
        .slice(1)
        .map((p, i) => ({ ...p, number: walked.length + i })),
    };
  }
}

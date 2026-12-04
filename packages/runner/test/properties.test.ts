import {
  applyAction,
  createWorld,
  worldSchema,
  type WorldDefinition,
} from '@codeforge/engine';
import fc from 'fast-check';
import { expect, it } from 'vitest';
import { COMMANDS, simulate, type Timeline } from '../src';
import { program, world } from './support';

const worlds = fc.integer({ min: 1, max: 6 }).chain((width) =>
  fc
    .record({
      rows: fc.array(
        fc.array(fc.constantFrom('.', 'P', 'b', 'c', '#', 'o'), {
          minLength: width,
          maxLength: width,
        }),
        { minLength: 1, maxLength: 6 },
      ),
      facing: fc.constantFrom('E', 'N', 'W', 'S'),
      maxActions: fc.integer({ min: 0, max: 25 }),
      marked: fc.boolean(),
    })
    .map(({ rows, facing, maxActions, marked }) => {
      const map = rows.map((row) => row.join(''));
      map[0] = '.' + map[0]!.slice(1);
      const x = width - 1,
        y = map.length - 1;
      map[y] = map[y]!.slice(0, x) + '.';
      const goals = marked ? [{ type: 'reach', x, y }] : [{ type: 'wave' }];
      return worldSchema.parse({
        schemaVersion: 1,
        map,
        robot: { x: 0, y: 0, facing },
        goals,
        maxActions,
      });
    }),
);
const action = fc.constantFrom(
  ...COMMANDS.filter((c) => c.kind === 'action').map((c) => c.name + '()'),
);
const query = fc.constantFrom(
  ...COMMANDS.filter((c) => c.kind === 'query').map((c) => c.name + '()'),
);
const block = fc.oneof(
  action,
  fc.constant('pass'),
  fc.tuple(query, action).map(([q, a]) => 'if ' + q + ':\n    ' + a),
  fc.tuple(query, action).map(([q, a]) => 'while ' + q + ':\n    ' + a),
  fc
    .tuple(fc.integer({ min: 0, max: 4 }), action)
    .map(([n, a]) => 'for i in range(' + n + '):\n    ' + a),
);
const programs = fc
  .array(block, { maxLength: 10 })
  .map((lines) => program(lines.join('\n')));
function verify(timeline: Timeline, world: WorldDefinition) {
  const { frames, trail } = timeline;
  let state = createWorld(world);
  const positions = [{ x: state.robot.x, y: state.robot.y, frameIndex: 0 }];
  expect(frames.at(-1)?.kind).toBe('end');
  for (const [i, f] of frames.entries()) {
    expect(f.index).toBe(i);
    if (i < frames.length - 1) expect(f.kind).not.toBe('end');
    if (f.kind === 'action') {
      const step = applyAction(state, f.action);
      expect(f.state).toEqual(step.state);
      expect(f.events).toEqual(step.events);
      if (
        f.state.robot.x !== state.robot.x ||
        f.state.robot.y !== state.robot.y
      )
        positions.push({
          x: f.state.robot.x,
          y: f.state.robot.y,
          frameIndex: i,
        });
      expect(f.state.tiles).toBe(state.tiles);
    } else if (i === 0) expect(f.state).toEqual(state);
    else expect(f.state).toBe(state);
    state = f.state;
  }
  expect(trail).toEqual(positions);
}
it('runs generated programs on valid worlds and preserves every frame invariant', () => {
  fc.assert(
    fc.property(programs, worlds, (p, w) =>
      verify(simulate(p, w, { maxSteps: 100 }), w),
    ),
    { numRuns: 250 },
  );
});
it('returns deterministic frames, outcomes and trails', () => {
  fc.assert(
    fc.property(programs, worlds, (p, w) => {
      expect(simulate(p, w, { maxSteps: 100 })).toEqual(
        simulate(p, w, { maxSteps: 100 }),
      );
    }),
    { numRuns: 250 },
  );
});

it('counts both enclosing ranges in order on each action', () => {
  fc.assert(
    fc.property(
      fc.integer({ min: 1, max: 6 }),
      fc.integer({ min: 1, max: 5 }),
      (rows, cols) => {
        const p = program(
          `for i in range(${rows}):\n    for j in range(2, ${2 + cols * 2}, 2):\n        turn_left()\nwave()`,
        );
        const actions = simulate(p, world()).frames.filter(
          (f) => f.kind === 'action',
        );
        const expected = Array.from({ length: rows * cols }, (_, i) => [
          [Math.floor(i / cols) + 1, rows],
          [(i % cols) + 1, cols],
        ]);
        expect(
          actions.map((f) => f.loops.map((l) => [l.index, l.total])),
        ).toEqual([...expected, []]);
      },
    ),
  );
});

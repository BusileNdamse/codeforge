import fc from 'fast-check';
import { expect, it } from 'vitest';
import {
  applyAction,
  createWorld,
  runActions,
  type Action,
  type Goal,
} from '../src';
import { definition, freeze } from './helpers';

const action = fc.constantFrom<Action>(
  'move_forward',
  'turn_left',
  'turn_right',
  'pick_up',
  'drop',
  'wave',
);
const geometry = fc.tuple(
  fc.integer({ min: 1, max: 16 }),
  fc.integer({ min: 1, max: 16 }),
);
const worlds = geometry.chain(([width, height]) => {
  const size = width * height;
  return fc
    .record({
      cells: fc.array(fc.constantFrom('.', '.', '#', 'o', 'P', 'b', 'c'), {
        minLength: size,
        maxLength: size,
      }),
      start: fc.integer({ min: 0, max: size - 1 }),
      target: fc.integer({ min: 0, max: size - 1 }),
      facing: fc.constantFrom('N', 'E', 'S', 'W'),
      maxActions: fc.integer({ min: 0, max: 25 }),
      collect: fc.boolean(),
      deliver: fc.boolean(),
      wave: fc.boolean(),
      reach: fc.boolean(),
    })
    .map(
      ({
        cells,
        start,
        target,
        facing,
        maxActions,
        collect,
        deliver,
        wave,
        reach,
      }) => {
        const tiles = [...cells];
        tiles[start] = tiles[start] === 'P' ? 'P' : '.';
        if (tiles[target] === '#' || tiles[target] === 'o') tiles[target] = '.';
        const map = Array.from({ length: height }, (_, y) =>
          tiles.slice(y * width, (y + 1) * width).join(''),
        );
        const at = { x: target % width, y: Math.floor(target / width) };
        const goals: Goal[] = [];
        if (reach) goals.push({ type: 'reach', ...at });
        if (wave) goals.push({ type: 'wave', ...at });
        if (collect && tiles.includes('b'))
          goals.push({ type: 'collect_all_batteries' });
        const crates = tiles.filter((c) => c === 'c').length;
        if (
          deliver &&
          crates > 0 &&
          tiles.filter((c) => c === 'P').length >= crates
        )
          goals.push({ type: 'deliver_all_crates' });
        if (!goals.length) goals.push({ type: 'wave' });
        return definition({
          schemaVersion: 1,
          map,
          robot: { x: start % width, y: Math.floor(start / width), facing },
          goals,
          maxActions,
        });
      },
    );
});

it('valid random worlds can be replayed exactly, stay on legal tiles, and halt permanently', () => {
  fc.assert(
    fc.property(worlds, fc.array(action, { maxLength: 40 }), (d, actions) => {
      const run = runActions(d, freeze(actions));
      expect(run.states).toHaveLength(run.actionsUsed + 1);
      let state = freeze(createWorld(d));
      expect(run.states[0]).toEqual(state);
      for (const [i, a] of actions.entries()) {
        const next = applyAction(state, a);
        if (state.status === 'running')
          expect(next.state).toEqual(run.states[i + 1]);
        else expect(next).toEqual({ state, events: [] });
        state = freeze(next.state);
      }
      for (const snapshot of run.states) {
        const { x, y } = snapshot.robot;
        if (snapshot.failure === 'fell_in_hole')
          expect(snapshot.tiles[y]?.[x]).toBe('o');
        else expect(snapshot.tiles[y]?.[x]).toMatch(/^[.P]$/u);
      }
      expect(runActions(d, actions)).toEqual(run);
      if (state.status !== 'running') {
        for (const a of [
          'move_forward',
          'turn_left',
          'turn_right',
          'pick_up',
          'drop',
          'wave',
        ] as const) {
          expect(applyAction(state, a)).toEqual({ state, events: [] });
        }
      }
    }),
    { numRuns: 250 },
  );
});

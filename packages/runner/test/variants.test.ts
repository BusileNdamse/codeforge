import { expect, it } from 'vitest';
import { simulate, simulateVariants } from '../src';
import { world, program } from './support';
it('reports all four outcomes, stops visible playback on the first failure and resets each world', () => {
  const good = world('..', [{ type: 'reach', x: 1, y: 0 }]),
    bad = world('.#');
  const p = program('move()'),
    run = simulateVariants(p, [good, bad, good, bad]);
  expect(run.failedWorld).toBe(2);
  expect(run.variantResults?.map((r) => r.kind)).toEqual([
    'success',
    'world_failure',
    'success',
    'world_failure',
  ]);
  expect(new Set(run.frames.map((f) => f.worldNumber))).toEqual(
    new Set([1, 2]),
  );
  expect(run.frames.filter((f) => f.transition)).toHaveLength(1);
  expect(simulateVariants(p, [good]).outcome).toEqual(
    simulate(p, good).outcome,
  );
  expect(() => simulateVariants(p, [])).toThrow(RangeError);
  expect(() => simulateVariants(p, Array(5).fill(good))).toThrow(RangeError);
});
it('distinguishes a while that runs forever from a stopped loop and an unrelated budget failure', () => {
  const floor = world('..', [{ type: 'wave' }], 3);
  for (const [source, options] of [
    ['while not at_goal():\n    turn_left()', {}],
    ['while not at_goal():\n    pass', { maxSteps: 8 }],
  ] as const)
    expect(simulate(program(source), floor, options).outcome).toMatchObject({
      exhaustedWhile: true,
    });
  const early = simulate(program('while on_crate():\n    wave()'), floor);
  expect(early.outcome.kind).toBe('incomplete');
  expect(
    simulate(
      program(
        'while on_crate():\n    wave()\nfor i in range(6):\n    turn_left()',
      ),
      floor,
    ).outcome,
  ).not.toHaveProperty('exhaustedWhile');
});

it('plays past the glow and catches an unsafe final block in variant programs', () => {
  const board = world('..#', [{ type: 'reach', x: 1, y: 0 }]);
  const plan = program('move()\nmove()');
  expect(simulate(plan, board).outcome.kind).toBe('success');
  expect(simulateVariants(plan, [board]).outcome).toMatchObject({
    kind: 'world_failure',
    reason: 'bumped_wall',
  });
});

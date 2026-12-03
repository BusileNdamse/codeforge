import { expect, it } from 'vitest';
import { parseWorld } from '../src';
import { base, definition, freeze } from './helpers';

const bad = (
  change: Record<string, unknown>,
  path: (string | number)[],
  message: string,
) => ({ change, path, message });
const reach = (x: number, y: number) => ({ type: 'reach', x, y });
it.each([
  bad({ schemaVersion: 2 }, ['schemaVersion'], 'Use schemaVersion 1.'),
  bad({ map: [] }, ['map'], 'A map needs at least one row.'),
  bad(
    { map: Array<string>(17).fill('.') },
    ['map'],
    'A map can contain at most 16 rows.',
  ),
  bad({ map: [''] }, ['map', 0], 'A row needs at least one tile.'),
  bad(
    { map: ['.'.repeat(17)] },
    ['map', 0],
    'A row can contain at most 16 tiles.',
  ),
  bad({ map: ['..', '.'] }, ['map', 1], 'All rows must have the same width.'),
  bad({ map: ['.X'] }, ['map', 0], 'Use only . # o P b c in a map row.'),
  bad(
    { robot: { ...base.robot, x: -1 } },
    ['robot', 'x'],
    'The x coordinate is outside the map.',
  ),
  bad(
    { robot: { ...base.robot, y: 1 } },
    ['robot', 'y'],
    'The y coordinate is outside the map.',
  ),
  bad(
    { robot: { ...base.robot, x: 0.5 } },
    ['robot', 'x'],
    'Use a whole-number coordinate.',
  ),
  ...['#', 'o', 'b', 'c'].map((tile) =>
    bad(
      { map: [tile] },
      ['robot'],
      'Start Bolt on empty floor or a delivery pad.',
    ),
  ),
  bad({ goals: [] }, ['goals'], 'Give the world at least one goal.'),
  bad(
    { goals: [reach(3, 0)] },
    ['goals', 0, 'x'],
    'The x coordinate is outside the map.',
  ),
  bad(
    { goals: [reach(1, -1)] },
    ['goals', 0, 'y'],
    'The y coordinate is outside the map.',
  ),
  ...['#', 'o'].map((tile) =>
    bad(
      { map: ['.' + tile], goals: [reach(1, 0)] },
      ['goals', 0],
      'Place the goal on floor or a delivery pad.',
    ),
  ),
  bad(
    { goals: [{ type: 'wave', x: 1 }] },
    ['goals', 0, 'y'],
    'Supply both x and y for a positioned wave.',
  ),
  bad(
    { goals: [{ type: 'wave', y: 0 }] },
    ['goals', 0, 'x'],
    'Supply both x and y for a positioned wave.',
  ),
  bad(
    { goals: [reach(1, 0), { y: 0, type: 'reach', x: 1 }] },
    ['goals', 1],
    'Remove the duplicate goal.',
  ),
  bad(
    { goals: [{ type: 'collect_all_batteries' }] },
    ['goals', 0],
    'Add a battery for the collection goal.',
  ),
  bad(
    { goals: [{ type: 'deliver_all_crates' }] },
    ['goals', 0],
    'Add a crate for the delivery goal.',
  ),
  bad(
    { map: ['.ccP'], goals: [{ type: 'deliver_all_crates' }] },
    ['goals', 0],
    'Provide at least one delivery pad per crate.',
  ),
  bad(
    { maxActions: 1001 },
    ['maxActions'],
    'The action limit cannot exceed 1000.',
  ),
  bad(
    { maxActions: -1 },
    ['maxActions'],
    'The action limit cannot be negative.',
  ),
  bad({ maxActions: 1.5 }, ['maxActions'], 'Use a whole-number action limit.'),
])('reports $path and "$message"', ({ change, path, message }) => {
  expect(parseWorld(freeze({ ...base, ...change }))).toContainEqual({
    path,
    message,
  });
});
it('reads JSON text, accepts pads, item-bearing floor and both map limits', () => {
  const d = definition(
    JSON.stringify({
      ...base,
      map: ['Pbc'],
      goals: [reach(1, 0), { type: 'wave', x: 2, y: 0 }],
    }),
  );
  expect(d.maxActions).toBe(200);
  expect(
    definition({
      ...base,
      map: Array<string>(16).fill('.'.repeat(16)),
      maxActions: 1000,
    }).map,
  ).toHaveLength(16);
  expect(definition({ ...base, map: ['.'], maxActions: 0 }).maxActions).toBe(0);
});
it('returns issues for malformed JSON and non-world values', () => {
  expect(parseWorld('{')).toEqual([
    { path: [], message: 'Supply a readable JSON world definition.' },
  ]);
  for (const input of [
    null,
    42,
    [],
    { ...base, goals: [{ type: 'fly' }] },
    { ...base, robot: { ...base.robot, facing: 'Up' } },
  ])
    expect(Array.isArray(parseWorld(freeze(input)))).toBe(true);
});

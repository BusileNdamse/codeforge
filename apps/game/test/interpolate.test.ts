import { expect, it } from 'vitest';
import { applyAction, createWorld, worldSchema } from '@codeforge/engine';
import { interpolate } from '../src/play/interpolate';
const start = createWorld(
  worldSchema.parse({
    schemaVersion: 1,
    map: ['.co'],
    robot: { x: 0, y: 0, facing: 'E' },
    goals: [{ type: 'wave' }],
  }),
);
it('moves in tile space and takes the short turn across north and east', () => {
  const north = applyAction(start, 'turn_left').state;
  expect(interpolate(start, north, 0.5).bolt.angle).toBe(-45);
  expect(interpolate(north, start, 0.5).bolt.angle).toBe(315);
  const moved = applyAction(start, 'move_forward').state;
  expect(interpolate(start, moved, 0.5).bolt.x).toBe(0.5);
  const fallen = applyAction(moved, 'move_forward').state;
  expect(interpolate(moved, fallen, 0.5).bolt).toMatchObject({
    x: 1.5,
    opacity: 1,
    scale: 0.725,
  });
  expect(interpolate(fallen, fallen, 1).bolt.opacity).toBe(1);
  expect(interpolate(fallen, fallen, 1).bolt.scale).toBeCloseTo(0.45);
});
it('lifts and drops the changed item and clears it at the endpoint', () => {
  const moved = applyAction(start, 'move_forward').state,
    picked = applyAction(moved, 'pick_up').state,
    dropped = applyAction(picked, 'drop').state;
  for (const [a, b] of [
    [moved, picked],
    [picked, dropped],
  ] as const) {
    expect(interpolate(a, b, 0.5).item).toEqual({
      kind: 'crate',
      x: 1,
      y: -0.225,
      scale: 0.75,
    });
    expect(interpolate(a, b, 1).item).toBeNull();
  }
});

import { expect, it } from 'vitest';
import { clamp01 } from '../src';
it.each([
  [-2, 0],
  [0, 0],
  [0.625, 0.625],
  [1, 1],
  [2, 1],
])('clamps %s to %s', (value, expected) => {
  expect(clamp01(value)).toBe(expected);
});
it('rejects NaN', () => {
  expect(() => clamp01(NaN)).toThrow(RangeError);
});

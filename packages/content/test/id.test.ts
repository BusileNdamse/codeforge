import { expect, it } from 'vitest';
import { parseLevelId } from '../src';
it('accepts a stable level ID', () => {
  expect(parseLevelId('first-steps-2')).toBe('first-steps-2');
});
it.each(['', 'First steps', 'a--b', 42])('rejects invalid ID %j', (value) => {
  expect(() => parseLevelId(value)).toThrow();
});

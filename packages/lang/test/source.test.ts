import { expect, it } from 'vitest';
import { countSourceLines } from '../src';
it.each([
  ['', 1],
  ['move()', 1],
  ['a\nb\n', 3],
  ['a\r\nb\rc', 3],
] as const)('counts lines in %j', (source, expected) => {
  expect(countSourceLines(source)).toBe(expected);
});

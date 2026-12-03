import { expect, it } from 'vitest';
import { createGrid } from '../src';
it('creates independent, empty rows in row-major order', () => {
  const grid = createGrid(3, 2);
  expect(grid).toEqual({
    width: 3,
    height: 2,
    cells: [
      [null, null, null],
      [null, null, null],
    ],
  });
  expect(grid.cells[0]).not.toBe(grid.cells[1]);
});
it.each([
  [0, 1],
  [1, -1],
  [2.5, 1],
  [1, Infinity],
])('rejects invalid dimensions %s by %s', (w, h) => {
  expect(() => createGrid(w, h)).toThrow(RangeError);
});

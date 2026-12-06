import { expect, test } from 'vitest';
import {
  depthOrder,
  fitModel,
  tileRise,
  mixProjection,
  projection,
  screenX,
  screenY,
} from '../src/world/projection';
const bounds = { left: 2, top: 1, right: 6, bottom: 4 };
test('an isometric grid has equal east and south slopes and fits cropped bounds', () => {
  const p = projection('toy', bounds, 390, 320);
  expect(p.a).toBe(-p.c);
  expect(p.b).toBe(p.d);
  expect(p.a / p.b).toBe(2);
  for (const x of [2, 7])
    for (const y of [1, 5]) {
      expect(screenX(p, x, y)).toBeGreaterThanOrEqual(0);
      expect(screenX(p, x, y)).toBeLessThanOrEqual(390);
      expect(screenY(p, x, y)).toBeGreaterThan(0);
      expect(screenY(p, x, y)).toBeLessThan(320);
    }
});
test('morph endpoints match both views and every corner interpolates linearly', () => {
  const a = projection('simple', bounds, 390, 320),
    b = projection('toy', bounds, 390, 320),
    out = { ...a };
  expect(mixProjection(out, a, b, 0)).toEqual(a);
  expect(mixProjection(out, a, b, 1)).toEqual(b);
  mixProjection(out, a, b, 0.5);
  for (const f of [screenX, screenY])
    expect(f(out, 4, 3)).toBeCloseTo((f(a, 4, 3) + f(b, 4, 3)) / 2);
});
test('each cropped cell is painted once, with its north and west neighbours first', () => {
  const order = depthOrder(bounds);
  expect(order).toHaveLength(20);
  expect(new Set(order.map((p) => p.x + ',' + p.y)).size).toBe(20);
  for (const [i, p] of order.entries())
    for (const next of order.slice(i + 1))
      expect(p.x + p.y).toBeLessThanOrEqual(next.x + next.y);
});

test('a fitted staircase stays on screen even while a landscape layout briefly collapses', () => {
  const heights = [
    { x: 0, y: 3, height: 0 },
    { x: 0, y: 2, height: 1 },
    { x: 1, y: 2, height: 1 },
    { x: 1, y: 1, height: 2 },
  ];
  for (const [w, h] of [
    [360, 240],
    [390, 410],
    [600, 1],
  ] as const) {
    const p = fitModel(heights, w, h);
    expect(p.a).toBeGreaterThan(0);
    expect(p.b).toBeGreaterThan(0);
    if (h === 1) continue;
    for (const tile of heights) {
      const x = screenX(p, tile.x + 0.5, tile.y + 0.5),
        y =
          screenY(p, tile.x + 0.5, tile.y + 0.5) - tileRise(tile.height, p, 1);
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(w);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(h);
    }
  }
});

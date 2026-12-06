export interface Bounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
}
export interface Projection {
  a: number;
  b: number;
  c: number;
  d: number;
  x: number;
  y: number;
}
export type BoardView = 'simple' | 'toy';
export const morphDuration = 600;
export const screenX = (p: Projection, x: number, y: number) =>
  p.x + p.a * x + p.c * y;
export const screenY = (p: Projection, x: number, y: number) =>
  p.y + p.b * x + p.d * y;

export function projection(
  view: BoardView,
  bounds: Bounds,
  width: number,
  height: number,
): Projection {
  const cols = bounds.right - bounds.left + 1,
    rows = bounds.bottom - bounds.top + 1;
  const cx = bounds.left + cols / 2,
    cy = bounds.top + rows / 2;
  if (view === 'simple') {
    const tile = Math.min(width / cols, height / rows);
    return {
      a: tile,
      b: 0,
      c: 0,
      d: tile,
      x: width / 2 - tile * cx,
      y: height / 2 - tile * cy,
    };
  }
  const unit = Math.min(
    width / (cols + rows + 0.55),
    height / ((cols + rows) * 0.5 + 2.7),
  );
  return {
    a: unit,
    b: unit * 0.5,
    c: -unit,
    d: unit * 0.5,
    x: width / 2 - unit * (cx - cy),
    y: height / 2 + unit * 0.45 - unit * 0.5 * (cx + cy),
  };
}

// Affine interpolation moves every shared tile corner along the same segment.
export function mixProjection(
  out: Projection,
  from: Projection,
  to: Projection,
  t: number,
) {
  const u = 1 - t;
  out.a = u * from.a + t * to.a;
  out.b = u * from.b + t * to.b;
  out.c = u * from.c + t * to.c;
  out.d = u * from.d + t * to.d;
  out.x = u * from.x + t * to.x;
  out.y = u * from.y + t * to.y;
  return out;
}
export function depthOrder(bounds: Bounds) {
  const tiles: { x: number; y: number }[] = [];
  for (let y = bounds.top; y <= bounds.bottom; y++)
    for (let x = bounds.left; x <= bounds.right; x++) tiles.push({ x, y });
  return tiles.sort((a, b) => a.x + a.y - b.x - b.y || a.x - b.x);
}

// Fit the occupied model, including raised tops and sprite headroom, in screen coordinates.
export function fitModel(
  cells: readonly { x: number; y: number; height: number }[],
  w: number,
  h: number,
): Projection {
  let left = Infinity,
    right = -Infinity,
    top = Infinity,
    bottom = -Infinity;
  for (const cell of cells) {
    left = Math.min(left, cell.x - cell.y - 1);
    right = Math.max(right, cell.x - cell.y + 1);
    top = Math.min(top, cell.x + cell.y);
    bottom = Math.max(bottom, cell.x + cell.y + 2);
  }
  const maxHeight = Math.max(0, ...cells.map((c) => c.height));
  const innerWidth = Math.max(1, w - 6),
    innerHeight = Math.max(1, h - 6);
  const side = Math.min(
    innerWidth / (right - left),
    innerHeight / ((bottom - top) * 0.45 + 1.8 + maxHeight * 0.25),
  );
  const pitch = Math.min(
    side * 0.97,
    (innerHeight - side * (1.8 + maxHeight * 0.25)) / (bottom - top),
  );
  const padTop = side * (1.4 + maxHeight * 0.25),
    padBottom = side * 0.4;
  return {
    a: side,
    c: -side,
    b: pitch,
    d: pitch,
    x: (w - side * (left + right)) / 2,
    y: (h - pitch * (top + bottom) + padTop - padBottom) / 2,
  };
}
export const tileRise = (height: number, p: Projection, blend: number) =>
  height * (p.a - p.c) * 0.125 * blend;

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

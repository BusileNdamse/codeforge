import type { ItemKind, WorldState } from '@codeforge/engine';
import type { Frame, TrailPoint } from '@codeforge/runner';
import type { MovingItem, Pose } from '../play/interpolate';
export interface Palette {
  ink: string;
  paper: string;
  teal: string;
  accent: string;
  muted: string;
  focus: string;
}
export function layoutWorld(
  width: number,
  height: number,
  cols: number,
  rows: number,
  dpr: number,
) {
  const tile = Math.min((width * 0.94) / cols, (height * 0.92) / rows);
  return {
    width,
    height,
    tile,
    ox: (width - cols * tile) / 2,
    oy: (height - rows * tile) / 2,
    dpr,
  };
}
export interface Scene {
  state: WorldState;
  bolt: Pose;
  item: MovingItem | null;
  trail: readonly TrailPoint[];
  index: number;
  frame?: Frame | undefined;
  progress: number;
  motion: boolean;
  colors: Palette;
}
type Layout = ReturnType<typeof layoutWorld>;
function startLayer(c: CanvasRenderingContext2D, l: Layout) {
  c.save();
  c.setTransform(l.dpr, 0, 0, l.dpr, 0, 0);
  c.clearRect(0, 0, l.width, l.height);
  c.translate(l.ox, l.oy);
  c.scale(l.tile, l.tile);
  c.lineCap = 'round';
  c.lineJoin = 'round';
}
function shapes(c: CanvasRenderingContext2D) {
  function box(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    color: string,
  ) {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
  function circle(x: number, y: number, r: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  function stroke(points: readonly number[], color: string, width: number) {
    c.beginPath();
    c.moveTo(points[0]!, points[1]!);
    for (let i = 2; i < points.length; i += 2)
      c.lineTo(points[i]!, points[i + 1]!);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  function ring(x: number, y: number, r: number, color: string, width: number) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  return { box, circle, stroke, ring };
}
export function drawTerrain(
  c: CanvasRenderingContext2D,
  l: Layout,
  state: WorldState,
  p: Palette,
) {
  startLayer(c, l);
  const { box, circle, stroke } = shapes(c);
  for (const [y, row] of state.tiles.entries())
    for (let x = 0; x < row.length; x++) {
      const tile = row[x];
      box(
        x + 0.013,
        y + 0.013,
        0.974,
        0.974,
        0.064,
        tile === '#' ? p.muted : p.paper,
      );
      if (tile === '#') {
        box(x + 0.055, y + 0.065, 0.89, 0.78, 0.065, p.teal);
        stroke([x + 0.12, y + 0.46, x + 0.88, y + 0.46], p.muted, 0.035);
        stroke([x + 0.43, y + 0.13, x + 0.43, y + 0.46], p.muted, 0.035);
        stroke([x + 0.66, y + 0.47, x + 0.66, y + 0.77], p.muted, 0.035);
      } else if (tile === 'o') {
        circle(x + 0.5, y + 0.52, 0.41, p.muted);
        circle(x + 0.5, y + 0.52, 0.32, p.ink);
      } else if (tile === 'P') {
        box(x + 0.12, y + 0.12, 0.76, 0.76, 0.11, p.accent);
        box(x + 0.19, y + 0.19, 0.62, 0.62, 0.07, p.paper);
        stroke([x + 0.28, y + 0.7, x + 0.38, y + 0.7], p.teal, 0.04);
      } else {
        circle(x + 0.14, y + 0.15, 0.019, p.muted);
        circle(x + 0.86, y + 0.85, 0.019, p.muted);
      }
    }
  c.restore();
}
export function drawWorld(
  c: CanvasRenderingContext2D,
  l: Layout,
  s: Scene,
  terrain: CanvasImageSource,
) {
  const { state, colors: p } = s;
  startLayer(c, l);
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(terrain, 0, 0);
  c.restore();
  const { box, circle, stroke, ring } = shapes(c);
  function item(kind: ItemKind, x: number, y: number, size = 1) {
    c.save();
    c.translate(x + 0.5, y + 0.5);
    c.scale(size, size);
    if (kind === 'crate') {
      box(-0.29, -0.29, 0.58, 0.58, 0.06, p.ink);
      box(-0.24, -0.24, 0.48, 0.48, 0.03, p.accent);
      stroke([-0.17, -0.17, 0.17, 0.17], p.ink, 0.055);
      stroke([0.17, -0.17, -0.17, 0.17], p.ink, 0.055);
    } else {
      box(-0.085, -0.29, 0.17, 0.09, 0.02, p.ink);
      box(-0.19, -0.22, 0.38, 0.5, 0.07, p.ink);
      box(-0.15, -0.18, 0.3, 0.42, 0.04, p.accent);
      stroke(
        [0.04, -0.12, -0.055, 0.02, 0.06, 0.02, -0.035, 0.15],
        p.ink,
        0.044,
      );
    }
    c.restore();
  }
  function tick(x: number, y: number) {
    stroke(
      [x + 0.65, y + 0.16, x + 0.75, y + 0.25, x + 0.94, y + 0.06],
      p.teal,
      0.07,
    );
  }
  for (const goal of state.definition.goals) {
    if (
      (goal.type !== 'reach' && goal.type !== 'wave') ||
      goal.x === undefined ||
      goal.y === undefined
    )
      continue;
    const { x, y } = goal;
    if (state.status === 'success') {
      tick(x, y);
      continue;
    }
    const pulse = s.motion ? 0.035 * Math.sin(s.progress * Math.PI) : 0;
    ring(x + 0.5, y + 0.5, 0.32 + pulse, p.teal, 0.034);
    if (goal.type === 'wave') {
      box(x + 0.42, y + 0.48, 0.19, 0.16, 0.07, p.teal);
      for (let finger = 0; finger < 3; finger++)
        stroke(
          [
            x + 0.445 + finger * 0.066,
            y + 0.52,
            x + 0.445 + finger * 0.066,
            y + 0.37,
          ],
          p.teal,
          0.043,
        );
      stroke([x + 0.43, y + 0.55, x + 0.36, y + 0.47], p.teal, 0.045);
    }
  }
  for (const at of s.trail) {
    if (at.frameIndex > s.index) break;
    circle(at.x + 0.5, at.y + 0.74, 0.055, p.teal);
  }
  for (const i of state.items) {
    if (
      s.item &&
      i.x === state.robot.x &&
      i.y === state.robot.y &&
      i.kind === s.item.kind
    )
      continue;
    item(i.kind, i.x, i.y);
    if (
      state.status === 'success' &&
      i.kind === 'crate' &&
      state.tiles[i.y]?.[i.x] === 'P'
    )
      tick(i.x, i.y);
  }
  const b = s.bolt,
    phase = s.motion ? Math.sin(Math.PI * s.progress) : 0;
  c.save();
  c.translate(b.x + 0.5, b.y + 0.5);
  if (state.failure === 'bumped_wall')
    c.translate(phase * 0.075 * Math.sin(s.progress * Math.PI * 8), 0);
  c.save();
  c.globalAlpha = b.opacity;
  c.scale(b.scale, b.scale);
  c.rotate((b.angle * Math.PI) / 180);
  box(-0.22, -0.31, 0.42, 0.14, 0.06, p.ink);
  box(-0.22, 0.17, 0.42, 0.14, 0.06, p.ink);
  box(-0.3, -0.24, 0.6, 0.48, 0.12, p.teal);
  box(0.03, -0.16, 0.18, 0.32, 0.085, p.ink);
  circle(0.125, -0.05, 0.055, p.paper);
  stroke([0.34, -0.075, 0.42, 0, 0.34, 0.075], p.ink, 0.045);
  if (s.frame?.kind === 'query')
    ring(0.12, -0.05, 0.085 + 0.07 * phase, p.accent, 0.035);
  if (s.frame?.kind === 'action' && s.frame.action === 'wave')
    stroke(
      [-0.1, -0.18, -0.18, -0.37, -0.12 + phase * 0.12, -0.44],
      p.accent,
      0.07,
    );
  c.restore();
  c.restore();
  if (state.carrying && !s.item) item('crate', b.x - 0.23, b.y - 0.24, 0.42);
  if (s.item) item(s.item.kind, s.item.x, s.item.y, s.item.scale);
  if (state.failure) {
    const x = b.x + 0.78,
      y = b.y + 0.18;
    if (state.failure === 'bumped_wall') {
      const star: number[] = [];
      for (let i = 0; i <= 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2,
          r = i % 2 ? 0.085 : 0.19;
        star.push(x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
      stroke(star, p.ink, 0.075);
      stroke(star, p.accent, 0.04);
    } else {
      circle(x, y, 0.18, p.ink);
      c.fillStyle = p.paper;
      c.save();
      c.setTransform(l.dpr, 0, 0, l.dpr, 0, 0);
      c.font = 'bold ' + l.tile * 0.26 + 'px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(
        state.failure === 'fell_in_hole' ? '!' : '?',
        l.ox + x * l.tile,
        l.oy + (y + 0.012) * l.tile,
      );
      c.restore();
    }
  }
  if (state.status === 'success' && s.frame?.kind === 'action' && phase > 0) {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        r = 0.4 + 0.22 * s.progress,
        dx = Math.cos(a),
        dy = Math.sin(a);
      stroke(
        [
          b.x + 0.5 + dx * r,
          b.y + 0.5 + dy * r,
          b.x + 0.5 + dx * (r + 0.1 * phase),
          b.y + 0.5 + dy * (r + 0.1 * phase),
        ],
        p.accent,
        0.06,
      );
    }
  }
  c.restore();
}

import {
  drawRoomShell,
  roomFloor,
  drawSocket,
  drawMachine,
  roomLight,
} from './rooms';
import type { Room } from '@codeforge/content';
import { drawBolt, shapes } from './bolt';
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
export function playableBounds(map: readonly string[]) {
  let left = map[0]!.length,
    right = 0,
    top = map.length,
    bottom = 0;
  map.forEach((row, y) =>
    [...row].forEach((tile, x) => {
      if (tile === '#') return;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }),
  );
  return {
    left: Math.max(0, left - 1),
    right: Math.min(map[0]!.length - 1, right + 1),
    top: Math.max(0, top - 1),
    bottom: Math.min(map.length - 1, bottom + 1),
  };
}
export function layoutWorld(
  width: number,
  height: number,
  cols: number,
  rows: number,
  dpr: number,
  bounds?: ReturnType<typeof playableBounds>,
) {
  if (bounds) {
    const w = bounds.right - bounds.left + 1,
      h = bounds.bottom - bounds.top + 1;
    const tile = Math.min(width / w, height / h);
    return {
      width,
      height,
      tile,
      dpr,
      ox: (width - w * tile) / 2 - bounds.left * tile,
      oy: (height - h * tile) / 2 - bounds.top * tile,
    };
  }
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
  painter?: typeof drawMachine | undefined;
  room?: Room | undefined;
  light?: number;
  repairTime?: number;
  reduced?: boolean;
  look?: import('@codeforge/content').Look | undefined;
  mood?: import('@codeforge/content').Mood | undefined;
  blink?: boolean;
  bob?: number;
  idlePhase?: number;
  turn?: string | undefined;
  count?: number | undefined;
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
export function drawTerrain(
  c: CanvasRenderingContext2D,
  l: Layout,
  state: WorldState,
  p: Palette,
  room?: Room,
) {
  startLayer(c, l);
  const { box, circle, stroke } = shapes(c);
  if (room) drawRoomShell(c, l, state, room);
  for (const [y, row] of state.tiles.entries())
    for (let x = 0; x < row.length; x++) {
      const tile = row[x];
      if (room && tile === '#') continue;
      box(
        x + 0.013,
        y + 0.013,
        0.974,
        0.974,
        0.064,
        tile === '#' ? p.muted : room ? roomFloor(room) : p.paper,
      );
      if (tile === '#') {
        box(x + 0.055, y + 0.065, 0.89, 0.78, 0.065, p.teal);
        stroke([x + 0.12, y + 0.46, x + 0.88, y + 0.46], p.muted, 0.035);
        stroke([x + 0.43, y + 0.13, x + 0.43, y + 0.46], p.muted, 0.035);
        stroke([x + 0.66, y + 0.47, x + 0.66, y + 0.77], p.muted, 0.035);
      } else if (tile === 'o' || tile === 'P') {
        if (!room) groundMark(c, x, y, tile, p);
      } else {
        circle(x + 0.14, y + 0.15, 0.019, p.muted);
        circle(x + 0.86, y + 0.85, 0.019, p.muted);
      }
    }
  c.restore();
}
function groundMark(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  tile: string,
  p: Scene['colors'],
) {
  const { box, stroke, circle } = shapes(c);
  if (tile === 'o') {
    box(x + 0.06, y + 0.06, 0.88, 0.88, 0.15, '#a7302f');
    for (let n = 0; n < 4; n++) {
      stroke(
        [x + 0.15 + n * 0.18, y + 0.09, x + 0.22 + n * 0.18, y + 0.17],
        '#231d2b',
        0.075,
      );
      stroke(
        [x + 0.15 + n * 0.18, y + 0.83, x + 0.22 + n * 0.18, y + 0.91],
        '#231d2b',
        0.075,
      );
    }
    circle(x + 0.5, y + 0.52, 0.41, '#100e22');
    circle(x + 0.5, y + 0.52, 0.32, p.ink);
  } else if (tile === 'P') {
    box(x + 0.12, y + 0.12, 0.76, 0.76, 0.11, p.accent);
    box(x + 0.19, y + 0.19, 0.62, 0.62, 0.07, p.paper);
    for (let n = 0; n < 3; n++)
      stroke(
        [x + 0.26 + n * 0.17, y + 0.68, x + 0.4 + n * 0.17, y + 0.32],
        '#bd812c',
        0.09,
      );
    c.save();
    c.setLineDash([0.1, 0.055]);
    c.strokeStyle = p.ink;
    c.lineWidth = 0.035;
    c.strokeRect(x + 0.2, y + 0.2, 0.6, 0.6);
    c.restore();
  }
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
  const shake =
    s.room?.machine === 'generator' &&
    !s.reduced &&
    (s.light ?? 0) > 0 &&
    (s.light ?? 0) < 1
      ? Math.sin((s.repairTime ?? 0) * 48) * l.tile * 0.022
      : 0;
  c.drawImage(terrain, shake * l.dpr, 0);
  c.restore();
  if (shake) c.translate(shake / l.tile, 0);
  const { box, circle, stroke, ring } = shapes(c);
  function item(kind: ItemKind, x: number, y: number, size = 1) {
    c.save();
    c.translate(x + 0.5, y + 0.5);
    c.scale(size, size);
    if (kind === 'battery') {
      c.shadowColor = '#ffd75e';
      c.shadowBlur = l.tile * 0.13;
    }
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
  const rise =
    s.room?.machine === 'lift' && !s.reduced
      ? 0.13 * Math.sin(Math.PI * (s.light ?? 0))
      : 0;
  if (s.room) {
    c.save();
    c.translate(0, -rise);
    drawSocket(c, s.room);
    c.restore();
    const outdoor = ['sandstone', 'mesa', 'amethyst'].includes(s.room.theme);
    roomLight(
      c,
      l,
      s.bolt.x,
      s.bolt.y,
      outdoor ? 0.72 + 0.28 * (s.light ?? 0) : (s.light ?? 0),
    );
    (s.painter ?? drawMachine)(
      c,
      s.room,
      s.light ?? 0,
      s.repairTime ?? 0,
      s.reduced ?? false,
    );
  }
  if (s.room)
    state.tiles.forEach((row, y) =>
      [...row].forEach((tile, x) => {
        if (tile === 'P' || tile === 'o') groundMark(c, x, y, tile, p);
      }),
    );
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
    const proximity = 1 / (1 + Math.abs(s.bolt.x - x) + Math.abs(s.bolt.y - y));
    c.save();
    ring(x + 0.5, y + 0.5, 0.45, '#08292e', 0.045);
    c.shadowColor = '#fff28c';
    c.shadowBlur = l.tile * 0.13;
    ring(x + 0.5, y + 0.5, 0.388, '#fff0a8', 0.055 + 0.02 * proximity);
    c.restore();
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
    circle(at.x + 0.5, at.y + 0.74, 0.055, s.look?.trail ?? p.teal);
  }
  for (const i of state.items) {
    if (
      s.item &&
      i.x === state.robot.x &&
      i.y === state.robot.y &&
      i.kind === s.item.kind
    )
      continue;
    if (
      s.room?.machine === 'crane' &&
      i.kind === 'crate' &&
      state.status === 'success' &&
      (s.light ?? 0) > 0.48
    )
      continue;
    c.save();
    if (i.kind === 'battery') {
      c.shadowColor = '#ffe359';
      c.shadowBlur = l.tile * 0.12;
    }
    item(i.kind, i.x, i.y);
    c.restore();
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
  c.translate(b.x + 0.5, b.y + 0.5 - rise);
  if (state.failure === 'bumped_wall')
    c.translate(phase * 0.075 * Math.sin(s.progress * Math.PI * 8), 0);
  c.save();
  c.globalAlpha = b.opacity;
  const moving =
    s.frame?.kind === 'action' && s.frame.action === 'move_forward';
  if (s.motion && moving) {
    for (let i = 0; i < 5; i++)
      circle(
        (i - 2) * 0.08,
        0.25 + phase * i * 0.06,
        0.018 + 0.022 * phase,
        p.muted,
      );
  }
  if (
    s.motion &&
    s.frame?.kind === 'action' &&
    s.frame.events.some((e) => e.type === 'picked_up' && e.item === 'battery')
  ) {
    for (let i = 0; i < 8; i++)
      circle(
        Math.cos(i) * (0.22 + phase * 0.35),
        Math.sin(i) * (0.22 + phase * 0.35),
        0.028,
        p.accent,
      );
  }
  c.translate(
    0,
    (s.bob ?? 0) - (state.status === 'success' ? phase * 0.21 : 0),
  );
  c.scale(
    b.scale * (1 + (moving ? 0.1 * phase : 0)),
    b.scale * (1 - (moving ? 0.08 * phase : 0)),
  );
  const turning =
    s.frame?.kind === 'action' &&
    (s.frame.action === 'turn_left' || s.frame.action === 'turn_right');
  if (turning && s.motion) c.translate(0, -0.14 * phase);
  c.rotate(state.status === 'success' ? 0.09 * Math.sin(s.idlePhase ?? 0) : 0);
  const facing = (['E', 'S', 'W', 'N'] as const)[
    (Math.round(b.angle / 90) + 4) % 4
  ]!;
  drawBolt(
    c,
    p,
    s.frame?.kind === 'action' && s.frame.action === 'wave',
    phase,
    s.frame?.kind === 'query',
    s.look?.toolArm
      ? { ...s.look, toolOpen: !!s.frame?.calls?.length }
      : s.look,
    s.mood ??
      (state.failure === 'bumped_wall'
        ? 'dizzy'
        : state.status === 'success'
          ? 'proud'
          : 'idle'),
    s.blink,
    facing,
    s.room?.machine === 'generator' && (s.light ?? 0) > 0.75,
  );
  const total = state.definition.map.reduce(
    (sum, row) => sum + [...row].filter((tile) => tile === 'b').length,
    0,
  );
  if (total) {
    box(-0.23, 0.12, 0.46, 0.13, 0.035, p.ink);
    const step = 0.4 / total;
    for (let pip = 0; pip < total; pip++)
      box(
        -0.2 + pip * step,
        0.145,
        step * 0.75,
        0.074,
        0.012,
        pip < state.batteriesCollected ? '#ffe258' : '#577073',
      );
  }
  if (s.turn) {
    c.rotate((b.angle * Math.PI) / 180);
    const side = s.turn === 'turn_left' ? -1 : 1;
    c.beginPath();
    c.arc(0, 0, 0.43, 0, (side * Math.PI) / 2, side < 0);
    c.strokeStyle = p.focus;
    c.lineWidth = 0.055;
    c.stroke();
    stroke(
      [0.09, side * 0.33, 0, side * 0.43, 0.12, side * 0.48],
      p.focus,
      0.05,
    );
  }
  c.restore();
  c.restore();
  if (s.count && s.motion) {
    const x = state.robot.x + 0.77,
      y = state.robot.y + 0.23 - phase * 0.08;
    circle(x, y, 0.18, p.ink);
    c.save();
    c.setTransform(l.dpr, 0, 0, l.dpr, 0, 0);
    c.fillStyle = p.paper;
    c.font = 'bold ' + l.tile * 0.27 + 'px sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(String(s.count), l.ox + x * l.tile, l.oy + y * l.tile);
    c.restore();
  }
  if (state.carrying && !s.item) item('crate', b.x, b.y - 0.54, 0.62);
  if (s.item) item(s.item.kind, s.item.x, s.item.y, s.item.scale);
  if (state.failure) {
    const orbit = s.idlePhase ?? 0;
    const x = b.x + 0.78 + Math.sin(orbit) * 0.075,
      y = b.y + 0.18 + Math.sin(orbit * 2) * 0.045;
    if (state.failure === 'bumped_wall') {
      for (let k = 0; k < 3; k++) {
        const angle = orbit + (k * 2 * Math.PI) / 3;
        const cx = b.x + 0.5 + Math.cos(angle) * 0.33;
        const cy = b.y + 0.17 + Math.sin(angle) * 0.09;
        c.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = (i * Math.PI) / 5 - Math.PI / 2 + angle * 0.3;
          const r = i % 2 ? 0.046 : 0.12;
          const px = cx + Math.cos(a) * r,
            py = cy + Math.sin(a) * r;
          if (!i) c.moveTo(px, py);
          else c.lineTo(px, py);
        }
        c.closePath();
        c.fillStyle = p.accent;
        c.fill();
        c.strokeStyle = p.ink;
        c.lineWidth = 0.026;
        c.stroke();
      }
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

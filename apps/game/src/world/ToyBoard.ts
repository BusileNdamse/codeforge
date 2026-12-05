import type { LevelDefinition, Look, Mood } from '@codeforge/content';
import type { Facing, WorldState } from '@codeforge/engine';
import type { Frame, TrailPoint } from '@codeforge/runner';
import { drawMachine } from './rooms';
import type { RoomVisit } from './RoomContext';
import { drawBolt } from './bolt';
import type { Palette } from './drawWorld';
import { playableBounds } from './drawWorld';
import {
  depthOrder,
  mixProjection,
  projection,
  screenX,
  screenY,
  type BoardView,
  type Projection,
} from './projection';
import { models, sprite, type Model } from './toyArt';

type Context = CanvasRenderingContext2D;
interface Decoration {
  x: number;
  y: number;
  prop: Model | undefined;
  mark: Model | undefined;
}
const tau = Math.PI * 2;
const dirs: Facing[] = ['E', 'S', 'W', 'N'];
const dress: Record<string, readonly Model[]> = {
  'awakening-lab': ['tank', 'console', 'pipe'],
  'loop-canyon': ['rock', 'cactus', 'rails'],
  'sensor-grove': ['tree', 'planter', 'light'],
};
const finishes = {
  'awakening-lab': [
    '#b6cbc5',
    '#adbfba',
    '#38454a',
    '#596a6b',
    '#293c40',
    '#49575a',
    '#2c343a',
    '#48cba5',
  ],
  'loop-canyon': [
    '#f6ca92',
    '#d8af89',
    '#5e453d',
    '#a47759',
    '#52392d',
    '#635752',
    '#363539',
    '#f3ae57',
  ],
  'sensor-grove': [
    '#c8dfa4',
    '#b7c5a5',
    '#374d3f',
    '#6a8564',
    '#344935',
    '#535f55',
    '#303d38',
    '#9bd567',
  ],
} as const;
type Region = keyof typeof finishes;
function oval(
  c: Context,
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: string,
) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, tau);
  c.fillStyle = color;
  c.fill();
}
function quad(
  c: Context,
  x: number,
  y: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  color: string,
) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x + ax, y + ay);
  c.lineTo(x + ax + bx, y + ay + by);
  c.lineTo(x + bx, y + by);
  c.closePath();
  c.fillStyle = color;
  c.fill();
}
function stamp(
  c: Context,
  image: HTMLCanvasElement,
  x: number,
  y: number,
  w: number,
  h = w,
) {
  c.drawImage(image, x - w / 2, y - h / 2, w, h);
}
function buffer(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}
export interface ToyFrame {
  state: WorldState;
  previous: WorldState;
  frame: Frame | undefined;
  progress: number;
  index: number;
  trail: readonly TrailPoint[];
  light: number;
  time: number;
  reduced: boolean;
  playing: boolean;
  mood: Mood | undefined;
  turn: string | undefined;
  fallAge: number;
  look: Look | undefined;
}
export interface BoardRenderer {
  paint(ctx: Context, frame: ToyFrame, blend: number, entry: number): void;
  readonly camera: Projection;
}
// Each board owns its terrain caches. All draw-frame coordinates are scalars.
export class ToyBoard implements BoardRenderer {
  readonly simple: Projection;
  readonly iso: Projection;
  readonly camera: Projection;
  private readonly tiles;
  private readonly decorations: readonly Decoration[];
  private readonly cache = new Array<HTMLCanvasElement | undefined>(8);
  private readonly robots = new Map<Mood, (HTMLCanvasElement | undefined)[]>();
  private readonly art = Object.fromEntries(
    Object.keys(models).map((k) => [k, sprite(k as Model)]),
  ) as Record<Model, HTMLCanvasElement>;
  private readonly background: CanvasGradient;
  private readonly halo: HTMLCanvasElement;
  private readonly total: number;
  private readonly skin;
  private readonly machineFrames: HTMLCanvasElement;
  private readonly modelWidth: number;
  private readonly modelHeight: number;
  private readonly modelScale = 40;
  private look: Look | undefined;
  constructor(
    private readonly w: number,
    private readonly h: number,
    private readonly dpr: number,
    private readonly world: WorldState,
    region: LevelDefinition['region'],
    ctx: Context,
    private readonly room: RoomVisit['room'],
    private readonly painter: typeof drawMachine = drawMachine,
  ) {
    const bounds = playableBounds(world.definition.map);
    this.simple = projection('simple', bounds, w, h);
    this.iso = projection('toy', bounds, w, h);
    this.camera = { ...this.iso };
    const palette = finishes[region as Region] ?? finishes['awakening-lab'];
    this.skin = palette;
    const props = dress[region] ?? dress['awakening-lab']!;
    this.tiles = depthOrder(bounds).map(({ x, y }) => {
      const hash = (x * 37 + y * 71 + x * y * 13) >>> 0,
        tile = world.tiles[y]![x];
      const wall = tile === '#';
      const prop =
        wall && (hash % 5 === 0 || (x === bounds.left && y === bounds.top))
          ? props[hash % props.length]
          : undefined;
      const goal =
        world.definition.goals.find(
          (g) => g.type === 'wave' && g.x === x && g.y === y,
        ) ??
        world.definition.goals.find(
          (g) => g.type === 'reach' && g.x === x && g.y === y,
        );
      const mark: Model | undefined =
        tile === 'o'
          ? 'hole'
          : goal?.type === 'wave'
            ? 'ring'
            : tile === 'P'
              ? 'stripes'
              : goal
                ? 'light'
                : undefined;
      return { x, y, wall, prop, mark };
    });
    this.decorations = this.tiles.filter(
      (tile) => tile.prop || tile.mark === 'light',
    );
    // Rasterise the original room repair into a small atlas in world coordinates.
    // A morph changes only its projection, with no path construction during playback.
    this.modelWidth = world.tiles[0]!.length;
    this.modelHeight = world.tiles.length;
    const fw = this.modelWidth * this.modelScale,
      fh = this.modelHeight * this.modelScale;
    this.machineFrames = buffer(fw * 3, fh * 3);
    const machine = this.machineFrames.getContext('2d')!;
    for (let step = 0; step < 9; step++) {
      machine.save();
      machine.translate((step % 3) * fw, Math.floor(step / 3) * fh);
      machine.scale(this.modelScale, this.modelScale);
      machine.beginPath();
      machine.rect(0, 0, this.modelWidth, this.modelHeight);
      machine.clip();
      this.painter(machine, this.room, step / 8, step / 4, false);
      machine.restore();
    }
    this.total = world.items.filter((i) => i.kind === 'battery').length;
    this.background = ctx.createLinearGradient(0, 0, w * 0.38, h);
    this.background.addColorStop(0, palette[5]);
    this.background.addColorStop(1, palette[6]);
    this.halo = buffer(96, 96);
    const halo = this.halo.getContext('2d')!,
      gradient = halo.createRadialGradient(48, 48, 1, 48, 48, 48);
    gradient.addColorStop(0, '#fff2acb0');
    gradient.addColorStop(0.35, '#ffda772e');
    gradient.addColorStop(1, '#ffda7700');
    halo.fillStyle = gradient;
    halo.fillRect(0, 0, 96, 96);
  }
  private terrain(
    c: Context,
    p: Projection,
    t: number,
    lit: boolean,
    decorated: boolean,
  ) {
    const s = this.skin,
      unit = p.a - p.c,
      depth = unit * 0.135 * t;
    // An offset silhouette grounds the whole model before its individual blocks are painted.
    if (t > 0) {
      c.save();
      c.shadowBlur = Math.max(1, depth * 0.6);
      c.shadowColor = '#172d3655';
      for (const tile of this.tiles) {
        quad(
          c,
          screenX(p, tile.x, tile.y) + depth * 0.35,
          screenY(p, tile.x, tile.y) + depth * 1.5,
          p.a,
          p.b,
          p.c,
          p.d,
          '#18232e45',
        );
      }
      c.restore();
    }
    for (const tile of this.tiles) {
      const x = screenX(p, tile.x + 0.016, tile.y + 0.016),
        y = screenY(p, tile.x + 0.016, tile.y + 0.016);
      const ax = p.a * 0.968,
        ay = p.b * 0.968,
        bx = p.c * 0.968,
        by = p.d * 0.968;
      if (t > 0) {
        quad(c, x + bx, y + by, ax, ay, 0, depth, tile.wall ? s[4] : s[3]);
        quad(c, x + ax, y + ay, bx, by, 0, depth, s[2]);
      }
      quad(c, x, y, ax, ay, bx, by, tile.wall ? s[2] : s[lit ? 0 : 1]);
      const px = screenX(p, tile.x + 0.5, tile.y + 0.5),
        py = screenY(p, tile.x + 0.5, tile.y + 0.5);
      if (tile.wall) {
        quad(
          c,
          x + ax * 0.09 + bx * 0.09,
          y + ay * 0.09 + by * 0.09,
          ax * 0.82,
          ay * 0.82,
          bx * 0.82,
          by * 0.82,
          s[4],
        );
      } else {
        c.beginPath();
        c.moveTo(x + bx * 0.93, y + by * 0.93);
        c.lineTo(x + bx * 0.045 + ax * 0.045, y + by * 0.045 + ay * 0.045);
        c.lineTo(x + ax * 0.92, y + ay * 0.92);
        c.strokeStyle = lit ? '#fff3cf' : '#c6d5c5';
        c.lineWidth = Math.max(0.65, unit * 0.018);
        c.stroke();
        oval(
          c,
          x + ax * 0.14 + bx * 0.14,
          y + ay * 0.14 + by * 0.14,
          unit * 0.019,
          unit * 0.012,
          s[3],
        );
        oval(
          c,
          x + ax * 0.86 + bx * 0.86,
          y + ay * 0.86 + by * 0.86,
          unit * 0.019,
          unit * 0.012,
          s[3],
        );
        if (tile.mark && tile.mark !== 'light') {
          c.save();
          c.transform(p.a, p.b, p.c, p.d, px, py);
          c.drawImage(this.art[tile.mark], -0.52, -0.52, 1.04, 1.04);
          c.restore();
        }
      }
    }
    if (decorated) this.decorate(c, p, t);
    this.machine(c, p, lit ? 1 : 0);
  }
  private decorate(c: Context, p: Projection, t: number) {
    const unit = p.a - p.c;
    for (const tile of this.decorations) {
      const px = screenX(p, tile.x + 0.5, tile.y + 0.5),
        py = screenY(p, tile.x + 0.5, tile.y + 0.5);
      if (tile.mark === 'light')
        stamp(c, this.art.light, px, py - unit * 0.12, unit * 0.82);
      if (tile.prop) {
        oval(
          c,
          px,
          py + unit * 0.07,
          unit * 0.27,
          unit * (0.09 + 0.04 * (1 - t)),
          '#18373648',
        );
        const height = unit * (0.53 + 0.18 * t);
        stamp(
          c,
          this.art[tile.prop],
          px,
          py - height * (0.13 + 0.15 * t),
          height,
        );
      }
    }
  }
  private machine(c: Context, p: Projection, light: number) {
    c.save();
    c.transform(p.a, p.b, p.c, p.d, p.x, p.y);
    const step = Math.round(light * 8),
      fw = this.modelWidth * this.modelScale,
      fh = this.modelHeight * this.modelScale;
    c.drawImage(
      this.machineFrames,
      (step % 3) * fw,
      Math.floor(step / 3) * fh,
      fw,
      fh,
      0,
      0,
      this.modelWidth,
      this.modelHeight,
    );
    c.restore();
  }
  private layer(view: BoardView, lit: boolean, decorated: boolean) {
    const key = (view === 'toy' ? 2 : 0) + (lit ? 1 : 0) + (decorated ? 4 : 0);
    let result = this.cache[key];
    if (!result) {
      result = buffer(
        Math.round(this.w * this.dpr),
        Math.round(this.h * this.dpr),
      );
      const c = result.getContext('2d')!;
      c.scale(this.dpr, this.dpr);
      this.terrain(
        c,
        view === 'toy' ? this.iso : this.simple,
        view === 'toy' ? 1 : 0,
        lit,
        decorated,
      );
      this.cache[key] = result;
    }
    return result;
  }
  // Map an endpoint texture into the live coordinate system. Both images share
  // the exact interpolated corners, even on an interrupted/reversed morph.
  private drawLayer(
    c: Context,
    view: BoardView,
    lit: boolean,
    opacity: number,
    decorated: boolean,
  ) {
    if (opacity <= 0) return;
    const source = view === 'toy' ? this.iso : this.simple,
      p = this.camera;
    const determinant = source.a * source.d - source.b * source.c;
    const a = (p.a * source.d - p.c * source.b) / determinant,
      b = (p.b * source.d - p.d * source.b) / determinant;
    const cx = (p.c * source.a - p.a * source.c) / determinant,
      d = (p.d * source.a - p.b * source.c) / determinant;
    c.save();
    c.transform(
      a,
      b,
      cx,
      d,
      p.x - a * source.x - cx * source.y,
      p.y - b * source.x - d * source.y,
    );
    c.globalAlpha = opacity;
    c.drawImage(this.layer(view, lit, decorated), 0, 0, this.w, this.h);
    c.restore();
  }
  private robot(
    face: Facing,
    blink: boolean,
    look: Look | undefined,
    mood: Mood,
    wave: boolean,
    raised: boolean,
  ) {
    if (this.look !== look) {
      this.robots.clear();
      this.look = look;
    }
    const key =
      dirs.indexOf(face) * 8 +
      (blink ? 1 : 0) +
      (wave ? 2 : 0) +
      (raised ? 4 : 0);
    let poses = this.robots.get(mood);
    if (!poses) {
      poses = new Array<HTMLCanvasElement | undefined>(32);
      this.robots.set(mood, poses);
    }
    let result = poses[key];
    if (result) return result;
    result = buffer(128, 128);
    const c = result.getContext('2d')!;
    c.translate(64, 65);
    c.scale(115, 115);
    // Bevel and rim light keep Bolt's silhouette readable on dark walls and pale floors.
    drawBolt(
      c,
      robotColors,
      wave,
      raised ? 0.6 : 0,
      false,
      look,
      mood,
      blink,
      face,
    );
    c.globalCompositeOperation = 'source-atop';
    const sheen = c.createLinearGradient(-0.32, -0.4, 0.27, 0.28);
    sheen.addColorStop(0, '#f8ffe568');
    sheen.addColorStop(0.45, '#ffffff00');
    sheen.addColorStop(1, '#113d4e4a');
    c.fillStyle = sheen;
    c.fillRect(-0.58, -0.58, 1.16, 1.16);
    poses[key] = result;
    return result;
  }
  paint(c: Context, s: ToyFrame, t: number, entry: number) {
    const p = mixProjection(this.camera, this.simple, this.iso, t);
    const zoom = 1 - entry * 0.055;
    p.a *= zoom;
    p.b *= zoom;
    p.c *= zoom;
    p.d *= zoom;
    p.x = this.w * 0.5 + (p.x - this.w * 0.5) * zoom;
    p.y = this.h * 0.5 + (p.y - this.h * 0.5) * zoom + entry * this.h * 0.026;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    const bright = Math.max(s.light, s.state.status === 'success' ? 1 : 0);
    c.fillStyle = this.background;
    c.fillRect(0, 0, this.w, this.h);
    if (bright) {
      c.fillStyle = this.skin[7];
      c.globalAlpha = bright * 0.73;
      c.fillRect(0, 0, this.w, this.h);
      c.globalAlpha = 1;
    }
    const lit = bright >= 1,
      morphing = t > 0 && t < 1;
    if (t < 1) this.drawLayer(c, 'simple', lit, 1, !morphing);
    if (t > 0) this.drawLayer(c, 'toy', lit, t, !morphing);
    if (bright > 0 && bright < 1) {
      if (t < 1) this.drawLayer(c, 'simple', true, bright * (1 - t), !morphing);
      if (t > 0) this.drawLayer(c, 'toy', true, bright * t, !morphing);
    }
    if (morphing) this.decorate(c, p, t);
    if (s.light > 0 && s.light < 1) this.machine(c, p, s.light);
    const unit = p.a - p.c,
      botSize = unit * (0.96 - 0.09 * t);
    const state = s.state,
      before = s.previous,
      progress = s.reduced ? 1 : s.progress,
      phase = Math.sin(Math.PI * progress);
    const action = s.frame?.kind === 'action' ? s.frame.action : undefined;
    const moving = action === 'move_forward',
      lifting = action === 'pick_up',
      dropping = action === 'drop';
    const fall = state.failure === 'fell_in_hole',
      respawn = fall && (s.reduced || s.fallAge >= 550);
    const travel = fall ? Math.min(1, s.fallAge / 160) : progress;
    const bx = respawn
        ? this.world.definition.robot.x
        : before.robot.x + (state.robot.x - before.robot.x) * travel,
      by = respawn
        ? this.world.definition.robot.y
        : before.robot.y + (state.robot.y - before.robot.y) * travel;
    const px = screenX(p, bx + 0.5, by + 0.5),
      py = screenY(p, bx + 0.5, by + 0.5);
    stamp(c, this.halo, px, py, unit * 2.05, unit * 1.25);
    for (const step of s.trail) {
      if (step.frameIndex > s.index) break;
      oval(
        c,
        screenX(p, step.x + 0.5, step.y + 0.68),
        screenY(p, step.x + 0.5, step.y + 0.68),
        unit * 0.04,
        unit * 0.023,
        '#34675f',
      );
    }
    for (const item of state.items) {
      if (
        dropping &&
        progress < 1 &&
        item.kind === 'crate' &&
        item.x === state.robot.x &&
        item.y === state.robot.y
      )
        continue;
      const x = screenX(p, item.x + 0.5, item.y + 0.5),
        y = screenY(p, item.x + 0.5, item.y + 0.5);
      const bob = s.reduced
        ? 0
        : Math.sin(s.time * 0.003 + item.x + item.y) * unit * 0.027;
      oval(c, x, y + unit * 0.08, unit * 0.2, unit * 0.063, '#29444250');
      stamp(
        c,
        this.art[item.kind === 'crate' ? 'box' : 'battery'],
        x,
        y - unit * 0.1 + (item.kind === 'battery' ? bob : 0),
        unit * 0.72,
      );
    }
    let angle = (dirs.indexOf(before.robot.facing) * Math.PI) / 2;
    const delta =
      ((dirs.indexOf(state.robot.facing) -
        dirs.indexOf(before.robot.facing) +
        6) %
        4) -
      2;
    angle += ((delta * Math.PI) / 2) * progress;
    const dx = Math.cos(angle),
      dy = Math.sin(angle),
      vx = p.a * dx + p.c * dy,
      vy = p.b * dx + p.d * dy;
    c.save();
    c.translate(px, py);
    c.rotate(Math.atan2(vy, vx));
    c.fillStyle = '#ffd16c';
    c.strokeStyle = '#193e47';
    c.lineWidth = unit * 0.025;
    c.beginPath();
    c.moveTo(unit * 0.47, 0);
    c.lineTo(unit * 0.29, -unit * 0.086);
    c.lineTo(unit * 0.29, unit * 0.086);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
    if (s.turn) {
      const sign = s.turn === 'turn_left' ? -1 : 1;
      c.save();
      c.translate(px, py);
      c.rotate(Math.atan2(vy, vx));
      c.strokeStyle = '#173e49';
      c.lineWidth = unit * 0.05;
      c.beginPath();
      c.arc(0, 0, unit * 0.42, 0, (sign * Math.PI) / 2, sign < 0);
      c.stroke();
      c.beginPath();
      c.moveTo(unit * 0.08, sign * unit * 0.35);
      c.lineTo(0, sign * unit * 0.42);
      c.lineTo(unit * 0.08, sign * unit * 0.48);
      c.stroke();
      c.restore();
    }
    const dance =
      state.status === 'success' && !s.reduced ? Math.sin(s.time * 0.019) : 0;
    const hop = s.reduced
      ? 0
      : (moving ? phase * 0.16 : Math.sin(s.time * 0.003) * 0.018) +
        Math.abs(dance) * 0.11;
    const fallPhase =
      fall && !respawn ? Math.min(1, Math.max(0, (s.fallAge - 160) / 270)) : 0;
    const shrink = 1 - fallPhase,
      bodyY =
        py -
        botSize * (0.19 + hop) +
        (lifting ? phase * botSize * 0.1 : 0) +
        fallPhase * botSize * 0.42;
    oval(c, px, py + unit * 0.13, unit * 0.28, unit * 0.082, '#15383c55');
    const wobble =
      state.failure === 'bumped_wall' && !s.reduced
        ? Math.sin(s.time * 0.033) * 0.085
        : 0;
    c.save();
    c.translate(px, bodyY);
    c.rotate(
      wobble +
        delta * phase * 0.19 +
        dance * 0.085 +
        (lifting ? 0.12 * phase : 0),
    );
    c.scale(
      shrink * (1 + (moving ? phase * 0.07 : 0)),
      shrink * (1 - (moving ? phase * 0.06 : 0)),
    );
    const face = dirs[(Math.round(angle / (Math.PI / 2)) + 4) % 4]!;
    const wave = action === 'wave' || state.status === 'success';
    stamp(
      c,
      this.robot(
        face,
        !s.reduced && s.time % 3300 < 145,
        s.look,
        s.mood ?? 'idle',
        wave,
        phase > 0.4 || dance > 0,
      ),
      0,
      0,
      botSize,
    );
    if (this.total) {
      const mw = botSize * 0.36;
      c.fillStyle = '#16393d';
      c.fillRect(-mw * 0.5, botSize * 0.115, mw, botSize * 0.095);
      const pip = mw / this.total;
      for (let i = 0; i < this.total; i++) {
        c.fillStyle = i < state.batteriesCollected ? '#ffe36c' : '#56777a';
        c.fillRect(
          -mw * 0.5 + i * pip + 1,
          botSize * 0.133,
          Math.max(1, pip - 2),
          botSize * 0.056,
        );
      }
    }
    c.restore();
    if (state.carrying || (dropping && progress < 1)) {
      const landing =
        dropping && progress > 0.8
          ? Math.sin((progress - 0.8) * 5 * Math.PI)
          : 0;
      const lift = lifting
        ? progress
        : dropping
          ? Math.max(0, 1 - progress / 0.8)
          : 1;
      const crateSize = unit * (0.7 - 0.16 * lift);
      stamp(
        c,
        this.art.box,
        px,
        py - unit * (0.08 + 0.69 * lift) - hop * unit * lift,
        crateSize * (1 + 0.12 * landing),
        crateSize * (1 - 0.15 * landing),
      );
    }
    if (
      lifting &&
      state.batteriesCollected > before.batteriesCollected &&
      progress < 1
    ) {
      stamp(
        c,
        this.art.battery,
        px + phase * unit * 0.28,
        py - unit * (0.06 + phase * 0.38 + progress * 0.085),
        unit * (0.64 - 0.52 * progress),
      );
      oval(
        c,
        px + phase * unit * 0.3,
        py - phase * unit * 0.44,
        unit * 0.036,
        unit * 0.036,
        '#fff6ab',
      );
    }
    if (state.failure === 'bumped_wall') {
      for (let i = 0; i < 3; i++) {
        const a = (i * tau) / 3 + s.time * 0.004;
        const x = px + Math.cos(a) * unit * 0.3,
          y = bodyY - unit * 0.4 + Math.sin(a) * unit * 0.08;
        quad(
          c,
          x,
          y - unit * 0.055,
          unit * 0.045,
          unit * 0.055,
          -unit * 0.045,
          unit * 0.055,
          '#ffda6d',
        );
      }
    }
    if (s.frame?.kind === 'action' && !s.reduced && progress < 1) {
      for (const event of s.frame.events) {
        if (event.type !== 'goal_met') continue;
        const goal = state.definition.goals[event.goalIndex];
        const gx = goal && 'x' in goal ? goal.x : undefined,
          gy = goal && 'y' in goal ? goal.y : undefined;
        stamp(
          c,
          this.halo,
          screenX(p, (gx ?? state.robot.x) + 0.5, (gy ?? state.robot.y) + 0.5),
          screenY(p, (gx ?? state.robot.x) + 0.5, (gy ?? state.robot.y) + 0.5),
          unit * (1 + phase * 1.6),
        );
      }
    }
  }
}
const robotColors: Palette = {
  ink: '#183b41',
  paper: '#fff5d5',
  teal: '#269d92',
  accent: '#ffd57b',
  muted: '#678788',
  focus: '#f8ffbd',
};

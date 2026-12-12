import { centered, sampleGesture, type Gesture } from './personality';
import type { LevelDefinition, Look, Mood } from '@codeforge/content';
import type { Position, Facing, WorldState } from '@codeforge/engine';
import type { Frame, TrailPoint } from '@codeforge/runner';
import { drawMachine } from './rooms';
import type { RoomVisit } from './RoomContext';
import { drawBolt } from './bolt';
import type { Palette } from './drawWorld';
import { playableBounds } from './drawWorld';
import {
  depthOrder,
  fitModel,
  tileRise,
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
  height: number;
  x: number;
  y: number;
  prop: Model | undefined;
  mark: Model | undefined;
}
const noPoints: readonly { x: number; y: number }[] = [];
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
  gesture?: { at: number; gesture: Gesture } | undefined;
  gaze?: Position;
  look: Look | undefined;
  target?: { x: number; y: number };
  chunk?: readonly { x: number; y: number }[] | undefined;
  guide?: readonly { x: number; y: number }[] | undefined;
  ghost?: { x: number; y: number; facing: Facing } | undefined;
  lamps?: readonly { x: number; y: number }[] | undefined;
}
export interface BoardRenderer {
  dispose(): void;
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
  private readonly cache = new Array<
    | { image: HTMLCanvasElement; projection: Projection; density: number }
    | undefined
  >(8);
  private readonly robots = new Map<Mood, (HTMLCanvasElement | undefined)[]>();
  private readonly art = Object.fromEntries(
    Object.keys(models).map((k) => [k, sprite(k as Model)]),
  ) as Record<Model, HTMLCanvasElement>;
  private background: CanvasGradient;
  private readonly halo: HTMLCanvasElement;
  private readonly total: number;
  private follow = 1;
  private panX = 0;
  private panY = 0;
  private lastTime = -1;
  private successAt = -1;
  private readonly skin;
  private readonly machineFrames: HTMLCanvasElement;
  private readonly modelWidth: number;
  private readonly modelHeight: number;
  private readonly modelScale = 40;
  private look: Look | undefined;
  constructor(
    private w: number,
    private h: number,
    private dpr: number,
    private readonly world: WorldState,
    region: LevelDefinition['region'],
    ctx: Context,
    private readonly room?: RoomVisit['room'],
    private readonly painter: typeof drawMachine = drawMachine,
    private readonly lighting: 'repair' | 'lit' = 'repair',
  ) {
    const bounds = playableBounds(world.definition.map);
    this.simple = projection('simple', bounds, w, h);

    const palette = finishes[region as Region] ?? finishes['awakening-lab'];
    this.skin = palette;
    const props = dress[region] ?? dress['awakening-lab']!;
    this.tiles = depthOrder(bounds)
      .filter(
        ({ x, y }) =>
          world.tiles[y]?.[x] !== '#' ||
          [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ].some(([dx, dy]) => {
            const cell = world.tiles[y + dy!]?.[x + dx!];
            return cell && cell !== '#';
          }),
      )
      .map(({ x, y }) => {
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
        return {
          x,
          y,
          wall,
          prop,
          mark,
          height: world.definition.heights?.[y]?.[x] ?? 0,
        };
      });
    this.iso = fitModel(this.tiles, w, h);
    this.camera = { ...this.iso };
    this.decorations = this.tiles.filter(
      (tile) => tile.prop || tile.mark === 'light',
    );
    // Rasterise the original room repair into a small atlas in world coordinates.
    // A morph changes only its projection, with no path construction during playback.
    this.modelWidth = world.tiles[0]!.length;
    this.modelHeight = world.tiles.length;
    const fw = this.modelWidth * this.modelScale,
      fh = this.modelHeight * this.modelScale;
    const columns = lighting === 'lit' ? 1 : 3;
    this.machineFrames = this.room
      ? buffer(fw * columns, fh * columns)
      : buffer(1, 1);
    const machine = this.machineFrames.getContext('2d')!;
    for (let slot = 0; this.room && slot < columns * columns; slot++) {
      const step = lighting === 'lit' ? 8 : slot;
      machine.save();
      machine.translate((slot % columns) * fw, Math.floor(slot / columns) * fh);
      machine.scale(this.modelScale, this.modelScale);
      machine.beginPath();
      for (const tile of this.tiles) machine.rect(tile.x, tile.y, 1, 1);
      machine.clip();
      this.painter(machine, this.room, step / 8, step / 4, false);
      machine.restore();
    }
    this.total = world.items.filter((i) => i.kind === 'battery').length;
    this.background = this.backdrop(ctx);
    this.halo = buffer(96, 96);
    const halo = this.halo.getContext('2d')!,
      gradient = halo.createRadialGradient(48, 48, 1, 48, 48, 48);
    gradient.addColorStop(0, '#fff2acb0');
    gradient.addColorStop(0.35, '#ffda772e');
    gradient.addColorStop(1, '#ffda7700');
    halo.fillStyle = gradient;
    halo.fillRect(0, 0, 96, 96);
  }
  private backdrop(ctx: Context) {
    const gradient = ctx.createLinearGradient(0, 0, this.w * 0.38, this.h);
    gradient.addColorStop(0, this.skin[5]);
    gradient.addColorStop(1, this.skin[6]);
    return gradient;
  }
  resize(w: number, h: number, dpr: number, ctx: Context) {
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    Object.assign(
      this.simple,
      projection('simple', playableBounds(this.world.definition.map), w, h),
    );
    Object.assign(this.iso, fitModel(this.tiles, w, h));
    this.background = this.backdrop(ctx);
  }
  private clearTerrain() {
    for (const layer of this.cache) if (layer) layer.image.width = 0;
    this.cache.fill(undefined);
  }
  dispose() {
    // Release backing stores immediately on world change or dismissal.
    // Model sprites are shared between boards and stay cached.
    this.machineFrames.width = 0;
    this.halo.width = 0;
    this.clearTerrain();
    for (const poses of this.robots.values())
      for (const pose of poses) if (pose) pose.width = 0;
    this.robots.clear();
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
      const rise = tileRise(tile.height, p, t);
      const x = screenX(p, tile.x + 0.016, tile.y + 0.016),
        y = screenY(p, tile.x + 0.016, tile.y + 0.016) - rise;
      const ax = p.a * 0.968,
        ay = p.b * 0.968,
        bx = p.c * 0.968,
        by = p.d * 0.968;
      if (t > 0) {
        quad(
          c,
          x + bx,
          y + by,
          ax,
          ay,
          0,
          depth + rise,
          tile.wall ? s[4] : s[3],
        );
        quad(c, x + ax, y + ay, bx, by, 0, depth + rise, s[2]);
      }
      quad(c, x, y, ax, ay, bx, by, tile.wall ? s[2] : s[lit ? 0 : 1]);
      const px = screenX(p, tile.x + 0.5, tile.y + 0.5),
        py =
          screenY(p, tile.x + 0.5, tile.y + 0.5) - tileRise(tile.height, p, t);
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
        if (!t && tile.height) {
          c.strokeStyle = s[2];
          c.lineWidth = Math.max(1, unit * 0.025);
          c.beginPath();
          for (let i = 0; i < tile.height; i++) {
            const sx = x + unit * 0.08 + i * unit * 0.082,
              sy = y + unit * 0.86;
            c.moveTo(sx, sy);
            c.lineTo(sx, sy - unit * 0.08);
            c.lineTo(sx + unit * 0.062, sy - unit * 0.08);
          }
          c.stroke();
        }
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
        py =
          screenY(p, tile.x + 0.5, tile.y + 0.5) - tileRise(tile.height, p, t);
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
    if (!this.room) return;
    c.save();
    c.transform(p.a, p.b, p.c, p.d, p.x, p.y);
    const step = this.lighting === 'lit' ? 0 : Math.round(light * 8),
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
    const projection = view === 'toy' ? this.iso : this.simple;
    // A layout change can move the board without changing the size of a tile.
    // Reproject the existing pixels and rerasterise only at a different resolution.
    const targetSize = (projection.a - projection.c) * this.dpr;
    const tileSize =
      result && (result.projection.a - result.projection.c) * result.density;
    if (
      !result ||
      !tileSize ||
      targetSize > tileSize * 1.25 ||
      targetSize < tileSize * 0.75
    ) {
      if (result) result.image.width = 0;
      const image = buffer(
        Math.round(this.w * this.dpr),
        Math.round(this.h * this.dpr),
      );
      result = { image, projection: { ...projection }, density: this.dpr };
      const c = image.getContext('2d')!;
      c.scale(this.dpr, this.dpr);
      this.terrain(c, projection, view === 'toy' ? 1 : 0, lit, decorated);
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
    const layer = this.layer(view, lit, decorated);
    const source = layer.projection,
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
    c.drawImage(
      layer.image,
      0,
      0,
      layer.image.width / layer.density,
      layer.image.height / layer.density,
    );
    c.restore();
  }
  private robot(
    face: Facing,
    blink: boolean,
    look: Look | undefined,
    mood: Mood,
    wave: boolean,
    raised: boolean,
    gaze: Position = centered,
    toolOpen = false,
  ) {
    if (this.look !== look) {
      this.robots.clear();
      this.look = look;
    }
    const key =
      (toolOpen ? 288 : 0) +
      (Math.sign(gaze.x) + 1 + (Math.sign(gaze.y) + 1) * 3) * 32 +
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
    const resolution = this.lighting === 'lit' ? 3 : 1;
    result = buffer(128 * resolution, 128 * resolution);
    const c = result.getContext('2d')!;
    c.scale(resolution, resolution);
    c.translate(64, 65);
    c.scale(115, 115);
    // Bevel and rim light keep Bolt's silhouette readable on dark walls and pale floors.
    drawBolt(
      c,
      robotColors,
      wave,
      raised ? 0.6 : 0,
      false,
      toolOpen && look ? { ...look, toolOpen } : look,
      mood,
      blink,
      face,
      false,
      gaze,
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
  // Render the lit diorama behind a front-facing, equipped Bolt. The terrain
  // and character poses share the same caches as the playable board.
  celebrate(
    c: Context,
    look: Look | undefined,
    elapsed: number,
    boss: boolean,
    dance = 0,
    stars = 1,
  ) {
    c.clearRect(0, 0, this.w, this.h);
    const w = this.w,
      h = this.h;
    c.drawImage(
      this.layer('toy', true, true).image,
      w * 0.04,
      -h * 0.04,
      w * 0.92,
      h * 0.82,
    );
    const dancing = elapsed > 0 && elapsed < 2600;
    const beat = dancing ? Math.sin(elapsed / 165) : 0;
    const approach = Math.min(1, Math.max(0, (elapsed - 2550) / 900));
    const pieces = (boss ? 34 : 14) + (stars === 3 ? 16 : 0);
    if (elapsed > 0 && elapsed < 3800)
      for (let i = 0; i < pieces; i++) {
        const y =
          ((elapsed * (0.09 + (i % 4) * 0.015) + i * 67) % (h + 25)) - 15;
        c.fillStyle = ['#ffcd68', '#8cf4cc', '#ff9484', '#bda7ff'][i % 4]!;
        c.fillRect(
          (w * ((i * 0.618) % 1) + Math.sin(elapsed / 280 + i) * 9 + w) % w,
          y,
          4 + (i % 4),
          3 + (i % 6),
        );
      }
    const size = Math.min(w * (boss ? 0.91 : 0.78), h * 0.95, boss ? 340 : 286);
    const x = w / 2 + beat * size * 0.035;
    const base = h * 0.94;
    oval(c, w / 2, base, size * 0.32, size * 0.06, '#061e2bb3');
    c.save();
    const hop = Math.abs(beat) * (dance === 1 || dance === 3 ? 0.17 : 0.045);
    c.translate(x, base - size * (0.4 + hop + approach * 0.04));
    c.scale(1 + approach * 0.14, 1 + approach * 0.14);
    if (dancing && dance === 0) c.scale(Math.cos(elapsed / 175), 1);
    if (dancing && dance === 3)
      c.rotate(
        Math.floor(elapsed / 850) * Math.PI * 2 +
          Math.PI * 2 * Math.min(1, (elapsed % 850) / 650),
      );
    else c.rotate(dance === 2 ? Math.round(beat * 2) * 0.1 : beat * 0.08);
    stamp(
      c,
      this.robot(
        'S',
        false,
        look,
        'proud',
        dance === 4 || approach > 0 || !dancing,
        beat > 0 || approach > 0,
      ),
      0,
      0,
      size,
    );
    c.restore();
  }
  paint(c: Context, s: ToyFrame, t: number, entry: number) {
    const p = mixProjection(this.camera, this.simple, this.iso, t);
    const live =
      s.playing && !s.reduced && s.state.status === 'running' && t === 1;
    const q = s.reduced ? 1 : s.progress,
      rx =
        s.previous.robot.x + (s.state.robot.x - s.previous.robot.x) * q + 0.5,
      ry =
        s.previous.robot.y + (s.state.robot.y - s.previous.robot.y) * q + 0.5;
    const bx0 = screenX(p, rx, ry),
      by0 = screenY(p, rx, ry),
      gx = screenX(
        p,
        (s.target?.x ?? s.state.robot.x) + 0.5,
        (s.target?.y ?? s.state.robot.y) + 0.5,
      ),
      gy = screenY(
        p,
        (s.target?.x ?? s.state.robot.x) + 0.5,
        (s.target?.y ?? s.state.robot.y) + 0.5,
      );
    const zoomGoal = live
      ? Math.max(
          1,
          Math.min(
            1.48,
            (this.w * 0.76) / Math.max(1, Math.abs(bx0 - gx)),
            (this.h * 0.69) / Math.max(1, Math.abs(by0 - gy)),
          ),
        )
      : 1;
    const ease = s.reduced
      ? 1
      : 1 - Math.exp(-Math.min(100, Math.max(0, s.time - this.lastTime)) / 95);
    this.lastTime = s.time;
    this.follow += (zoomGoal - this.follow) * ease;
    const pan = (center: number, span: number) =>
      Math.max(
        (-span * (this.follow - 1)) / 2,
        Math.min(
          (span * (this.follow - 1)) / 2,
          (span / 2 - center) * this.follow,
        ),
      );
    this.panX += ((live ? pan((bx0 + gx) / 2, this.w) : 0) - this.panX) * ease;
    this.panY += ((live ? pan((by0 + gy) / 2, this.h) : 0) - this.panY) * ease;
    const zoom = (1 - entry * 0.055) * this.follow;
    p.a *= zoom;
    p.b *= zoom;
    p.c *= zoom;
    p.d *= zoom;
    p.x = this.w * 0.5 + (p.x - this.w * 0.5) * zoom + this.panX;
    p.y =
      this.h * 0.5 +
      (p.y - this.h * 0.5) * zoom +
      entry * this.h * 0.026 +
      this.panY;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    if (s.state.status === 'success') {
      if (this.successAt < 0) this.successAt = s.time;
    } else this.successAt = -1;
    const recovery =
      this.successAt < 0
        ? 0
        : s.reduced
          ? 1
          : Math.min(1, (s.time - this.successAt) / 630);
    const bright = Math.max(s.light, recovery);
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
    const heightAt = (x: number, y: number) =>
      this.world.definition.heights?.[y]?.[x] ?? 0;
    const groundY = (x: number, y: number) =>
      screenY(p, x + 0.5, y + 0.5) - tileRise(heightAt(x, y), p, t);
    const unit = p.a - p.c;
    for (const point of s.chunk ?? noPoints) {
      quad(
        c,
        screenX(p, point.x + 0.08, point.y + 0.08),
        screenY(p, point.x + 0.08, point.y + 0.08) -
          tileRise(heightAt(point.x, point.y), p, t),
        p.a * 0.84,
        p.b * 0.84,
        p.c * 0.84,
        p.d * 0.84,
        '#ffd448a3',
      );
    }
    for (const lamp of s.lamps ?? noPoints) {
      const lx = screenX(p, lamp.x + 0.5, lamp.y + 0.5),
        ly = groundY(lamp.x, lamp.y);
      stamp(c, this.halo, lx, ly, unit * 0.95);
      oval(c, lx - unit * 0.17, ly, unit * 0.048, unit * 0.038, '#ffdd61');
    }
    if (recovery > 0 && recovery < 1) {
      for (const cell of this.tiles) {
        const wave =
          recovery * (this.modelWidth + this.modelHeight + 2) - cell.x - cell.y;
        if (wave > 0 && wave < 2)
          stamp(
            c,
            this.halo,
            screenX(p, cell.x + 0.5, cell.y + 0.5),
            groundY(cell.x, cell.y),
            unit * 1.3,
          );
      }
    }
    const botSize = unit * (0.96 - 0.09 * t);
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
      py =
        screenY(p, bx + 0.5, by + 0.5) -
        tileRise(
          heightAt(before.robot.x, before.robot.y) * (1 - travel) +
            heightAt(state.robot.x, state.robot.y) * travel,
          p,
          t,
        );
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
        y = groundY(item.x, item.y);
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
      : (moving
          ? phase * (s.look?.springs ? 0.28 : 0.16)
          : Math.sin(s.time * 0.003) * 0.018) +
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
      (s.reduced
        ? 0
        : (state.carrying ? -0.1 : 0) +
          (lifting && state.batteriesCollected > before.batteriesCollected
            ? Math.sin(progress * tau * 2) * 0.12
            : 0)) +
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
    const idle = !s.playing && !s.reduced && !s.frame;
    const gesture = s.gesture
      ? sampleGesture(s.gesture.gesture, s.time - s.gesture.at)
      : undefined;
    if (gesture) {
      c.translate(0, -gesture.lift * botSize);
      c.rotate(gesture.tilt);
      c.scale(1 / gesture.stretch, gesture.stretch);
    }
    if (idle && s.time % 9000 > 7300)
      c.scale(
        1,
        1 + 0.045 * Math.sin((((s.time % 9000) - 7300) * Math.PI) / 1700),
      );
    const wave =
      gesture?.waving ||
      (idle && s.time % 8500 > 7000) ||
      action === 'wave' ||
      state.status === 'success';
    stamp(
      c,
      this.robot(
        face,
        !s.reduced && s.time % 3300 < 145,
        s.look,
        s.mood ?? 'idle',
        wave,
        phase > 0.4 || dance > 0 || (idle && Math.sin(s.time / 200) > 0),
        idle ? s.gaze : centered,
        !!s.look?.toolArm && !!s.frame?.calls?.length,
      ),
      0,
      0,
      botSize,
    );
    if (s.look?.lens && s.frame?.kind === 'query') {
      c.strokeStyle = '#aeffe5';
      c.lineWidth = botSize * 0.03;
      c.beginPath();
      c.arc(botSize * 0.09, -botSize * 0.12, botSize * 0.105, 0, tau);
      c.stroke();
    }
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
    if (s.guide?.length) {
      c.save();
      c.strokeStyle = '#17454d';
      c.fillStyle = '#fff298';
      c.lineWidth = Math.max(2, unit * 0.038);
      c.lineCap = 'round';
      for (let i = 0; i < s.guide.length; i++) {
        const here = s.guide[i]!,
          x = screenX(p, here.x + 0.5, here.y + 0.5),
          y = groundY(here.x, here.y) + unit * 0.12;
        const to = s.guide[i + 1];
        if (!to) {
          c.beginPath();
          c.ellipse(x, y + unit * 0.07, unit * 0.35, unit * 0.19, 0, 0, tau);
          c.stroke();
          c.strokeStyle = '#fff298';
          c.lineWidth = Math.max(1, unit * 0.021);
          c.stroke();
          break;
        }
        const dx = screenX(p, to.x + 0.5, to.y + 0.5) - x,
          dy = groundY(to.x, to.y) + unit * 0.12 - y;
        for (let j = 1; j <= 3; j++) {
          oval(
            c,
            x + (dx * j) / 5,
            y + (dy * j) / 5,
            unit * 0.04,
            unit * 0.04,
            '#123e48',
          );
          oval(
            c,
            x + (dx * j) / 5,
            y + (dy * j) / 5,
            unit * 0.021,
            unit * 0.021,
            '#fff298',
          );
        }
        c.save();
        c.translate(x + dx * 0.76, y + dy * 0.76);
        c.rotate(Math.atan2(dy, dx));
        c.beginPath();
        c.moveTo(unit * 0.095, 0);
        c.lineTo(-unit * 0.06, -unit * 0.075);
        c.lineTo(-unit * 0.06, unit * 0.075);
        c.closePath();
        c.stroke();
        c.fill();
        c.restore();
      }
      c.restore();
    }
    if (s.ghost) {
      const g = s.ghost;
      c.save();
      c.globalAlpha = 0.57;
      stamp(
        c,
        this.robot(g.facing, false, s.look, 'curious', false, false),
        screenX(p, g.x + 0.5, g.y + 0.5),
        screenY(p, g.x + 0.5, g.y + 0.5) -
          tileRise(heightAt(Math.round(g.x), Math.round(g.y)), p, t) -
          botSize * 0.2,
        botSize,
      );
      c.restore();
    }
    if (s.frame?.kind === 'action' && !s.reduced && progress < 1) {
      for (const event of s.frame.events) {
        if (event.type !== 'goal_met') continue;
        const goal = state.definition.goals[event.goalIndex];
        const gx = goal && 'x' in goal ? goal.x : undefined,
          gy = goal && 'y' in goal ? goal.y : undefined;
        const sparkX = screenX(
            p,
            (gx ?? state.robot.x) + 0.5,
            (gy ?? state.robot.y) + 0.5,
          ),
          sparkY = groundY(gx ?? state.robot.x, gy ?? state.robot.y);
        for (let i = 0; i < 8; i++) {
          const angle = (i * tau) / 8;
          oval(
            c,
            sparkX + Math.cos(angle) * unit * progress * 0.65,
            sparkY + Math.sin(angle) * unit * progress * 0.55,
            unit * 0.035,
            unit * 0.035,
            '#fff398',
          );
        }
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

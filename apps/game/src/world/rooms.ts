import type { Room } from '@codeforge/content';
import type { WorldState } from '@codeforge/engine';
import type { layoutWorld } from './drawWorld';
import { shapes } from './shapes';

type Layout = ReturnType<typeof layoutWorld>;
// Structural metal, painted trim, luminous accent and floor enamel.
const finishes: Record<
  Room['theme'],
  readonly [string, string, string, string]
> = {
  sandstone: ['#863f37', '#de8558', '#ffe789', '#f6c593'],
  mesa: ['#914e3c', '#ce866b', '#a9ffdf', '#eac29a'],
  amethyst: ['#6a4560', '#be7996', '#d2c0ff', '#e5bdac'],
  lamplight: ['#704b3d', '#bf8460', '#ffd673', '#ffdfa5'],
  'power bay': ['#245867', '#589aab', '#89ffe0', '#deeee0'],
  observatory: ['#443c68', '#8577a0', '#f5b9ff', '#e9dfef'],
  gallery: ['#5d4855', '#ae7979', '#ffcc7e', '#ffdfb9'],
  'lift shaft': ['#454959', '#8e879c', '#ffd163', '#e1e1dd'],
  ventilation: ['#365754', '#6b9986', '#c1fbae', '#e4ead7'],
  waterworks: ['#205565', '#4799aa', '#69deff', '#d7ece5'],
  glasshouse: ['#445e4b', '#78a277', '#ffabbd', '#e8ecd0'],
  'radio loft': ['#655045', '#b08c61', '#ffd588', '#f7e0bf'],
  ravine: ['#414c65', '#798da2', '#ffcd77', '#e3e9e2'],
  gantry: ['#574e41', '#a39470', '#ffc15a', '#f5e7c5'],
  workshop: ['#59455d', '#9c7890', '#ffd896', '#efdfd9'],
  'core chamber': ['#413e5e', '#83798d', '#8affdc', '#e4e5e9'],
};
const ink = '#122c39',
  steel = '#a9c1c4',
  off = '#455660',
  gold = '#ffd484';
export function roomFloor(room: Room) {
  return finishes[room.theme][3];
}
export function drawRoomShell(
  c: CanvasRenderingContext2D,
  l: Layout,
  state: WorldState,
  room: Room,
) {
  const [metal, trim] = finishes[room.theme],
    { box, stroke, circle } = shapes(c);
  const left = -l.ox / l.tile,
    top = -l.oy / l.tile,
    w = l.width / l.tile,
    h = l.height / l.tile;
  const wash = c.createLinearGradient(0, top, 0, top + h);
  wash.addColorStop(0, metal);
  wash.addColorStop(0.64, ink);
  wash.addColorStop(1, '#0b1d2a');
  c.fillStyle = wash;
  c.fillRect(left, top, w, h);
  // The far wall is one continuous structure, separate from the tiled play surface.
  c.save();
  c.globalAlpha = 0.38;
  for (let x = Math.floor(left / 2) * 2; x < left + w; x += 2) {
    stroke([x, top, x, top + h], trim, 0.12);
    stroke([x, top + 0.1, x + 1.85, top + 0.84, x + 1.85, top + h], trim, 0.05);
  }
  stroke([left, top + 0.31, left + w, top + 0.31], steel, 0.07);
  c.restore();
  // Riveted panels continue past the grid into the surrounding workshop.
  for (let y = Math.floor(top); y < top + h; y++)
    for (let x = Math.floor(left); x < left + w; x++) {
      if (state.tiles[y]?.[x] !== '#') continue;
      box(x + 0.012, y + 0.013, 0.974, 0.973, 0.055, metal);
      stroke([x + 0.04, y + 0.88, x + 0.95, y + 0.88], ink, 0.035);
      circle(x + 0.1, y + 0.14, 0.021, trim);
      if (x === room.mount[0] && y === room.mount[1]) continue;
      if ((x + 2 * y) % 3 === 1) continue;
      c.save();
      c.globalAlpha = 0.58;
      const k = Math.abs(x + 3 * y) % room.props.length;
      switch (room.props[k]) {
        case 'cables':
        case 'pipes':
        case 'ducts':
          stroke(
            [
              x,
              y + 0.49,
              x + 0.32,
              y + 0.49,
              x + 0.47,
              y + 0.33,
              x + 1,
              y + 0.33,
            ],
            ink,
            0.14,
          );
          stroke(
            [
              x,
              y + 0.46,
              x + 0.32,
              y + 0.46,
              x + 0.47,
              y + 0.3,
              x + 1,
              y + 0.3,
            ],
            trim,
            0.084,
          );
          box(x + 0.72, y + 0.226, 0.085, 0.15, 0.016, steel);
          break;
        case 'windows':
          box(x + 0.19, y + 0.17, 0.62, 0.47, 0.1, ink);
          box(x + 0.23, y + 0.21, 0.54, 0.38, 0.07, '#597d89');
          stroke([x + 0.49, y + 0.18, x + 0.49, y + 0.65], metal, 0.05);
          break;
        case 'rails':
        case 'girders':
          stroke(
            [x + 0.12, y + 0.74, x + 0.84, y + 0.17, x + 0.84, y + 0.75],
            trim,
            0.075,
          );
          break;
        case 'workbench':
          box(x + 0.1, y + 0.56, 0.8, 0.1, 0.035, '#c89362');
          box(x + 0.27, y + 0.29, 0.17, 0.24, 0.025, steel);
          circle(x + 0.66, y + 0.42, 0.12, ink);
          break;
        case 'aerials':
          stroke([x + 0.17, y + 0.63, x + 0.69, y + 0.25], steel, 0.035);
          for (let j = 0; j < 3; j++)
            stroke(
              [
                x + 0.26 + j * 0.13,
                y + 0.4 - j * 0.08,
                x + 0.41 + j * 0.13,
                y + 0.6 - j * 0.08,
              ],
              trim,
              0.04,
            );
          break;
        case 'tank':
        case 'meter':
          box(x + 0.24, y + 0.2, 0.52, 0.48, 0.045, ink);
          for (let j = 0; j < 4; j++)
            box(x + 0.3 + j * 0.1, y + 0.27, 0.06, 0.28, 0.02, trim);
          break;
        case 'planters':
          box(x + 0.15, y + 0.5, 0.7, 0.18, 0.04, '#bd8258');
          for (let j = 0; j < 3; j++)
            stroke(
              [x + 0.28 + j * 0.19, y + 0.5, x + 0.25 + j * 0.19, y + 0.34],
              steel,
              0.045,
            );
          break;
        case 'hazards':
          for (let j = 0; j < 3; j++)
            stroke(
              [x + 0.18 + j * 0.21, y + 0.62, x + 0.36 + j * 0.21, y + 0.36],
              gold,
              0.06,
            );
          break;
        case 'grilles':
          for (let j = 0; j < 4; j++)
            stroke(
              [x + 0.23, y + 0.25 + j * 0.1, x + 0.76, y + 0.25 + j * 0.1],
              ink,
              0.048,
            );
          break;
        case 'lamps':
          box(x + 0.23, y + 0.2, 0.54, 0.3, 0.1, ink);
          box(x + 0.28, y + 0.26, 0.44, 0.14, 0.055, steel);
          break;
      }
      c.restore();
    }
}
export function roomLight(
  c: CanvasRenderingContext2D,
  l: Layout,
  x: number,
  y: number,
  light: number,
) {
  const left = -l.ox / l.tile,
    top = -l.oy / l.tile;
  c.save();
  if (light > 0) {
    c.globalAlpha = light * 0.12;
    c.fillStyle = '#ffd58a';
    c.fillRect(left, top, l.width / l.tile, l.height / l.tile);
  }
  if (light < 1) {
    c.globalCompositeOperation = 'saturation';
    c.globalAlpha = (1 - light) * 0.88;
    c.fillStyle = '#888';
    c.fillRect(left, top, l.width / l.tile, l.height / l.tile);
  }
  c.restore();
  if (light >= 1) return;
  const g = c.createRadialGradient(
    x + 0.5,
    y + 0.5,
    0.2,
    x + 0.5,
    y + 0.5,
    1.75,
  );
  g.addColorStop(0, 'rgba(12,14,16,0.10)');
  g.addColorStop(1, 'rgba(12,14,16,.59)');
  c.save();
  c.globalAlpha = 1 - light;
  c.fillStyle = g;
  c.fillRect(
    -l.ox / l.tile,
    -l.oy / l.tile,
    l.width / l.tile,
    l.height / l.tile,
  );
  c.restore();
}
export function drawSocket(c: CanvasRenderingContext2D, room: Room) {
  const { box, ring, stroke } = shapes(c),
    [x, y] = room.socket;
  if (['lamp', 'pump', 'greenhouse', 'radio'].includes(room.machine)) return;
  c.save();
  c.translate(x + 0.5, y + 0.5);
  box(-0.41, -0.36, 0.82, 0.72, 0.12, ink);
  box(-0.35, -0.3, 0.7, 0.6, 0.09, '#f4d796');
  if (room.machine === 'tower') {
    box(-0.11, -0.05, 0.24, 0.24, 0.04, ink);
    for (let j = 0; j < 4; j++)
      stroke([-0.09 + j * 0.065, -0.01, -0.09 + j * 0.065, -0.16], ink, 0.046);
  } else if (room.machine === 'lift' || room.machine === 'bridge') {
    stroke([-0.19, 0.06, 0, -0.11, 0.19, 0.06], ink, 0.064);
  } else if (room.machine === 'charger') {
    stroke([0.08, -0.22, -0.12, 0.02, 0.09, 0.02, -0.08, 0.22], ink, 0.067);
  } else if (room.machine === 'crane' || room.machine === 'doors') {
    for (let j = 0; j < 3; j++)
      stroke([-0.2 + j * 0.14, 0.17, -0.1 + j * 0.14, -0.17], ink, 0.055);
  } else ring(0, 0, 0.22, ink, 0.048);
  c.restore();
}
export function drawMachine(
  c: CanvasRenderingContext2D,
  room: Room,
  light: number,
  time: number,
  reduced: boolean,
) {
  const { box, stroke, circle } = shapes(c),
    [, trim, accent] = finishes[room.theme],
    live = light > 0.01;
  const power = live ? accent : off,
    spin = reduced ? 0 : time,
    progress = reduced ? (live ? 1 : 0) : light;
  const [mx, my] = room.mount;
  if (room.machine === 'hallway' || room.machine === 'generator') {
    const walls: readonly (readonly number[])[] =
      room.machine === 'hallway'
        ? [
            [1, 0],
            [2, 0],
            [3, 0],
            [4, 1],
            [4, 2],
            [4, 3],
          ]
        : [
            [0, 0],
            [2, 0],
            [4, 0],
            [6, 0],
            [0, 2],
            [3, 2],
            [0, 4],
            [4, 4],
          ];
    walls.forEach(([x, y], i) => {
      if (x === undefined || y === undefined) return;
      const on = light >= (i + 1) / walls.length - 0.04;
      box(x + 0.24, y + 0.3, 0.52, 0.22, 0.07, ink);
      box(x + 0.28, y + 0.34, 0.44, 0.12, 0.04, on ? accent : off);
      if (on && room.machine === 'generator') {
        stroke(
          [x + 0.5, y + 0.3, x + 0.5, y + 0.12, x + 0.9, y + 0.12],
          accent,
          0.04,
        );
        circle(
          x + 0.53 + 0.25 * Math.sin(spin * 4 + i),
          y + 0.12,
          0.036,
          '#fffef2',
        );
      }
    });
  }
  if (room.machine === 'lamp' && live) {
    const warm = c.createRadialGradient(
      mx + 0.5,
      my + 0.7,
      0.1,
      mx + 0.5,
      my + 1.3,
      2,
    );
    warm.addColorStop(0, 'rgba(255,204,102,.38)');
    warm.addColorStop(1, 'rgba(255,194,92,0)');
    c.save();
    c.globalAlpha = light;
    c.fillStyle = warm;
    c.fillRect(mx - 1.5, my - 0.8, 4, 4.1);
    c.restore();
  }
  if (room.machine === 'pump') {
    const x = mx + 0.33,
      y = my + 0.44;
    stroke(
      [x, y, x - 0.08, y, x - 0.08, y + 0.87, x - 1.48, y + 0.87],
      ink,
      0.17,
    );
    stroke(
      [x, y, x - 0.08, y, x - 0.08, y + 0.87, x - 1.48, y + 0.87],
      live ? '#358eb3' : steel,
      0.096,
    );
    if (live)
      for (let i = 0; i < 4; i++)
        circle(
          x - 0.1 - ((i * 0.31 + spin * 0.48) % 1.34),
          y + 0.87,
          0.033,
          '#9aefff',
        );
  }
  c.save();
  c.translate(mx + 0.5, my + 0.5);
  function gear(x: number, y: number, r: number, blades: number) {
    circle(x, y, r, ink);
    circle(x, y, r * 0.82, trim);
    c.save();
    c.translate(x, y);
    c.rotate(spin * 4 * progress);
    for (let i = 0; i < blades; i++) {
      c.rotate((2 * Math.PI) / blades);
      box(
        -r * 0.12,
        -r * 0.77,
        r * 0.33,
        r * 0.66,
        0.035,
        live ? accent : steel,
      );
    }
    c.restore();
    circle(x, y, r * 0.22, ink);
    circle(x, y, r * 0.12, power);
  }
  switch (room.machine) {
    case 'track':
    case 'points':
    case 'gate':
      for (let j = 0; j < 4; j++)
        box(-0.45 + j * 0.23, -0.32, 0.13, 0.65, 0.02, trim);
      stroke([-0.49, -0.18, 0, -0.18, 0.5, -0.18], steel, 0.06);
      stroke(
        [
          -0.49,
          0.19,
          0,
          0.19,
          0.5,
          room.machine === 'points' ? 0.19 - 0.32 * progress : 0.19,
        ],
        power,
        0.07,
      );
      if (room.machine === 'gate')
        stroke(
          [-0.4, 0.3, 0.33 - 0.65 * progress, 0.3 - 0.7 * progress],
          accent,
          0.08,
        );
      break;
    case 'turbine':
    case 'dynamo':
      stroke([0, 0.42, 0, -0.16], steel, 0.1);
      gear(0, -0.12, 0.34, room.machine === 'turbine' ? 3 : 8);
      break;
    case 'signal':
    case 'beacon':
    case 'platform':
      box(-0.05, -0.3, 0.1, 0.75, 0.02, steel);
      box(-0.32, -0.4, 0.64, 0.38, 0.07, ink);
      for (let i = 0; i < (room.machine === 'beacon' ? 1 : 3); i++)
        circle(
          room.machine === 'beacon' ? 0 : -0.21 + i * 0.21,
          -0.2,
          room.machine === 'beacon' ? 0.15 : 0.085,
          live ? '#afffc7' : off,
        );
      break;
    case 'water':
      stroke([-0.28, 0.42, -0.21, -0.09, 0.21, -0.09, 0.28, 0.42], steel, 0.07);
      box(-0.37, -0.38, 0.74, 0.43, 0.1, trim);
      box(
        -0.29,
        -0.04 - 0.24 * progress,
        0.58,
        0.06 + 0.24 * progress,
        0.04,
        live ? '#69d7e6' : off,
      );
      break;
    case 'cable':
    case 'freight':
      stroke([-0.6, -0.15, 0.6, -0.43], steel, 0.05);
      c.translate(-0.25 + 0.46 * progress, -0.09 * progress);
      stroke([0, -0.28, 0, -0.04], ink, 0.055);
      box(
        -0.21,
        -0.05,
        0.42,
        0.33,
        0.055,
        room.machine === 'cable' ? trim : gold,
      );
      box(-0.14, 0, 0.28, 0.12, 0.025, power);
      break;
    case 'crystal':
      for (let i = 0; i < 3; i++) {
        const x = (i - 1) * 0.22,
          y = Math.abs(i - 1) * 0.16;
        stroke(
          [
            x - 0.09,
            0.29,
            x - 0.13,
            y - 0.12,
            x,
            y - 0.37,
            x + 0.12,
            y - 0.09,
            x + 0.08,
            0.29,
            x - 0.09,
            0.29,
          ],
          power,
          0.06,
        );
      }
      break;
    case 'clock':
      circle(0, 0, 0.43, trim);
      circle(0, 0, 0.36, live ? '#ffedbe' : steel);
      c.rotate(spin * progress);
      stroke([0.16, 0.04, 0, 0, 0, -0.27], ink, 0.06);
      break;
    case 'lamp':
      stroke([0, -0.5, 0, -0.18], ink, 0.07);
      circle(0, 0.1, 0.17, live ? '#fff2b1' : '#849493');
      box(-0.34, -0.17, 0.68, 0.27, 0.13, ink);
      box(-0.41, 0.04, 0.82, 0.11, 0.045, trim);
      if (live) {
        c.save();
        c.globalAlpha = 0.2 + 0.25 * light;
        c.fillStyle = accent;
        c.beginPath();
        c.moveTo(-0.28, 0.15);
        c.lineTo(-0.62, 0.98);
        c.lineTo(0.62, 0.98);
        c.lineTo(0.28, 0.15);
        c.fill();
        c.restore();
        box(
          -0.3,
          0.1,
          0.6,
          0.064,
          0.03,
          !reduced && light < 0.65 && Math.sin(light * 42) < 0 ? steel : accent,
        );
      }
      break;
    case 'charger':
      box(-0.46, -0.28, 0.92, 0.56, 0.1, ink);
      box(0.43, -0.12, 0.07, 0.24, 0.025, steel);
      for (let i = 0; i < 5; i++)
        box(
          -0.38 + i * 0.155,
          -0.18,
          0.12,
          0.36,
          0.028,
          light > i / 5 && live ? accent : off,
        );
      if (live && !reduced && light < 1)
        stroke(
          [-0.1, 0.34, 0.08, 0.48, -0.05, 0.54, 0.04, 0.69],
          accent,
          0.047,
        );
      break;
    case 'tower':
      stroke(
        [-0.3, 0.38, 0, -0.29, 0.28, 0.38, -0.3, 0.38, 0.13, 0.09, -0.13, 0.09],
        steel,
        0.063,
      );
      circle(0, -0.27, 0.085, power);
      box(-0.24, -0.13, 0.48, 0.25, 0.05, ink);
      circle(0.08, -0.016, 0.075, live ? accent : '#8aadb3');
      if (live) {
        for (let i = 0; i < 3; i++) {
          const r = 0.14 + i * 0.16 + (reduced ? 0 : (spin * 0.38) % 0.14);
          c.beginPath();
          c.arc(0, -0.27, r, Math.PI * 1.07, Math.PI * 1.93);
          c.strokeStyle = accent;
          c.lineWidth = 0.035;
          c.stroke();
        }
      }
      break;
    case 'hallway':
      box(-0.38, -0.23, 0.76, 0.46, 0.08, ink);
      for (let i = 0; i < 3; i++)
        circle(
          -0.23 + i * 0.23,
          0,
          0.074,
          light > (i + 0.1) / 3 ? accent : off,
        );
      break;
    case 'lift':
      box(-0.44, -0.4, 0.88, 0.82, 0.07, ink);
      box(-0.34, -0.31, 0.68, 0.61, 0.035, trim);
      stroke(
        [0, 0.2, 0, -0.16, -0.15, -0.01, 0, -0.16, 0.15, -0.01],
        power,
        0.074,
      );
      box(
        -0.43,
        0.32 - 0.09 * Math.sin(Math.PI * progress),
        0.86,
        0.1,
        0.03,
        power,
      );
      break;
    case 'fan':
      gear(0, 0, 0.43, 5);
      if (live && !reduced && light < 1)
        for (let j = 0; j < 9; j++)
          circle(
            Math.sin(j * 2.3) * 0.28 + progress * (j % 3) * 0.24,
            0.35 + progress * 0.53,
            0.019 + (j % 3) * 0.009,
            steel,
          );
      break;
    case 'pump':
      box(-0.4, -0.41, 0.53, 0.8, 0.08, ink);
      box(-0.33, -0.33, 0.39, 0.62, 0.035, off);
      if (live)
        box(
          -0.33,
          0.29 - 0.61 * progress,
          0.39,
          0.61 * progress,
          0.025,
          '#57d5ff',
        );
      stroke(
        [0.12, 0.2, 0.33, 0.2, 0.33, -0.23, 0.52, -0.23],
        live ? '#59d6fa' : steel,
        0.092,
      );
      gear(-0.13, 0.18, 0.14, 3);
      break;
    case 'greenhouse':
      box(-0.48, 0.16, 0.96, 0.22, 0.05, '#b97251');
      for (let i = 0; i < 3; i++) {
        const x =
            -0.3 +
            i * 0.3 +
            (1 - progress) * 0.09 +
            (live ? Math.sin(spin * 1.5 + i) * 0.035 : 0),
          y = -0.07 - progress * (0.22 + (i % 2) * 0.1);
        stroke([x, 0.17, x, y], live ? '#4eb26d' : steel, 0.055);
        stroke(
          [x, y + 0.12, x - 0.09, y + 0.07, x - 0.04, y + 0.16],
          live ? '#81e888' : steel,
          0.06,
        );
        for (let j = 0; j < 5; j++)
          circle(
            x + Math.cos(j * 1.257) * 0.075,
            y + Math.sin(j * 1.257) * 0.075,
            0.023 + 0.034 * progress,
            live ? accent : '#8c9c91',
          );
        circle(x, y, 0.041, live ? gold : off);
      }
      break;
    case 'radio':
      box(-0.46, -0.14, 0.92, 0.49, 0.07, '#ad7859');
      box(-0.38, -0.09, 0.76, 0.33, 0.04, ink);
      stroke([0.21, -0.13, 0.41, -0.46], steel, 0.035);
      gear(-0.17, 0.07, 0.12, 6);
      box(0.04, -0.04, 0.28, 0.08, 0.02, power);
      circle(0.16, 0.14, 0.066, steel);
      if (live) {
        for (let i = 0; i < 2; i++) {
          const y = -0.21 - i * 0.12 - (reduced ? 0 : (spin * 0.22) % 0.15);
          circle(-0.35 + i * 0.24, y, 0.044, accent);
          stroke(
            [
              -0.31 + i * 0.24,
              y,
              -0.31 + i * 0.24,
              y - 0.12,
              -0.23 + i * 0.24,
              y - 0.09,
            ],
            accent,
            0.027,
          );
        }
      }
      break;
    case 'bridge':
      stroke([-0.43, -0.28, 0.43, -0.28], steel, 0.075);
      stroke([-0.43, 0.28, 0.43, 0.28], steel, 0.075);
      for (let i = 0; i < 5; i++) {
        const x = -0.42 + i * 0.17 * progress;
        box(x, -0.34, 0.155, 0.68, 0.027, live ? '#c9975d' : off);
        circle(x + 0.07, -0.23, 0.022, ink);
      }
      break;
    case 'crane': {
      const swing = progress * 0.43,
        h = 0.21 + 0.66 * Math.sin(Math.PI * progress);
      box(-0.46, 0.34, 0.21, 0.1, 0.03, ink);
      stroke([-0.36, 0.33, -0.36, -0.29, 0.41, -0.29, -0.3, 0.01], gold, 0.065);
      stroke([0.1 + swing * 0.48, -0.26, 0.1 + swing * 0.48, h], steel, 0.034);
      stroke(
        [
          0.1 + swing * 0.48,
          h,
          0.06 + swing * 0.48,
          h + 0.09,
          -0.01 + swing * 0.48,
          h + 0.05,
        ],
        power,
        0.055,
      );
      if (live && progress > 0.48) {
        box(-0.04 + swing * 0.48, h + 0.06, 0.24, 0.22, 0.025, '#c58a50');
        stroke(
          [-0.02 + swing * 0.48, h + 0.08, 0.17 + swing * 0.48, h + 0.26],
          ink,
          0.027,
        );
      }
      break;
    }
    case 'doors':
      box(-0.46, -0.46, 0.92, 0.88, 0.045, ink);
      box(-0.38, -0.36, 0.76, 0.72, 0.02, live ? gold : off);
      if (live) {
        stroke([-0.3, 0.23, 0.28, 0.23, 0.28, 0.3], trim, 0.05);
        circle(0.14, 0.04, 0.084, trim);
        stroke([-0.22, 0.22, -0.22, 0.06, -0.15, -0.06], ink, 0.033);
      }
      for (const side of [-1, 1]) {
        const width = 0.365 * (1 - 0.81 * progress);
        box(side < 0 ? -0.37 : 0.37 - width, -0.35, width, 0.68, 0.019, trim);
      }
      box(-0.29, -0.44, 0.58, 0.07, 0.02, power);
      break;
    case 'generator':
      box(-0.5, -0.39, 1, 0.78, 0.09, ink);
      box(-0.44, -0.33, 0.88, 0.66, 0.065, trim);
      gear(-0.06, 0, 0.31, 7);
      for (let i = 0; i < 3; i++)
        circle(
          0.34,
          -0.17 + i * 0.16,
          0.047,
          light > (i + 0.1) / 3 ? accent : off,
        );
      if (live && !reduced && light < 1)
        stroke(
          [-0.48, -0.12, -0.59, -0.28, -0.63, -0.14, -0.74, -0.3],
          accent,
          0.033,
        );
      break;
  }
  if (!live) {
    // A split casing and a loose wire remain legible when animation is disabled.
    stroke(
      [-0.32, -0.24, -0.16, -0.11, -0.22, -0.03, -0.04, 0.12],
      '#1b2024',
      0.062,
    );
    stroke([0.3, 0.16, 0.34, 0.28, 0.26, 0.4], '#a28c75', 0.036);
    for (let i = 0; i < 3; i++)
      circle(
        -0.43 + i * 0.2,
        0.34 + Math.sin(spin + i) * 0.056,
        0.021,
        '#b3aea2',
      );
  }
  c.restore();
}

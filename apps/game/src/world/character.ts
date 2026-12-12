import { centered } from './personality';
import { shapes } from './shapes';
import { expression } from './expression';
import type { Look, Mood } from '@codeforge/content';
import type { Position, Facing } from '@codeforge/engine';
import type { Palette } from './drawWorld';
export function drawCharacter(
  c: CanvasRenderingContext2D,
  p: Palette,
  mood: Mood,
  closed: boolean,
  look: Look | undefined,
  facing: Facing = 'S',
  waving = false,
  phase = 0,
  powered = false,
  learning = false,
  gaze: Position = centered,
  sensing = false,
) {
  const { box, circle, ring, stroke } = shapes(c);
  const body = look?.body ?? '#24978a',
    gold = '#ffbd55',
    dark = '#153840',
    mint = learning ? '#d8a4ff' : '#acffe3';
  const [lean, hand, eye] = expression[mood];
  if (look?.trail)
    for (let i = 0; i < 3; i++)
      circle(-0.28 - i * 0.055, 0.31 - i * 0.04, 0.025 - i * 0.004, look.trail);
  const sideView = facing === 'E' || facing === 'W',
    back = facing === 'N';
  if (facing === 'W') c.scale(-1, 1);
  if (sideView) c.scale(0.85, 1);
  if (look?.motor !== false) {
    box(-0.2, 0.26, 0.16, 0.15, 0.055, dark);
    box(0.04, 0.26, 0.16, 0.15, 0.055, dark);
  }
  if (look?.springs)
    for (const x of [-0.12, 0.12])
      stroke(
        [x - 0.064, 0.29, x + 0.064, 0.31, x - 0.064, 0.34, x + 0.064, 0.36],
        mint,
        0.022,
      );
  box(-0.195, 0.12, 0.39, 0.22, 0.09, dark);
  box(-0.175, 0.13, 0.35, 0.18, 0.07, body);
  box(-0.09, 0.18, 0.18, 0.065, 0.023, gold);
  circle(0.12, 0.19, 0.016, mint);
  if (powered || look?.core) {
    circle(0.03, 0.2, 0.085, '#ffe395');
    circle(0.03, 0.2, 0.045, '#fffcee');
  }
  for (const side of [-1, 1]) {
    const y =
      (waving && side === 1 ? -0.21 - Math.sin(phase * Math.PI) * 0.14 : hand) +
      (side === -1 && mood === 'curious' ? 0.14 : 0);
    stroke([side * 0.17, 0.18, side * 0.28, 0.18, side * 0.33, y], dark, 0.052);
    box(side * 0.33 - 0.047, y - 0.05, 0.095, 0.1, 0.035, gold);
  }
  stroke([-0.02, -0.22, -0.025, -0.32, lean, -0.37], dark, 0.035);
  circle(lean, -0.38, 0.055, dark);
  circle(lean, -0.388, 0.041, gold);
  box(-0.31, -0.225, 0.62, 0.405, 0.105, dark);
  box(-0.29, -0.214, 0.58, 0.366, 0.09, body);
  if (back) {
    box(-0.24, -0.15, 0.48, 0.24, 0.06, '#27665f');
    for (let i = 0; i < 3; i++)
      stroke(
        [-0.15, -0.085 + i * 0.055, 0.07, -0.085 + i * 0.055],
        dark,
        0.018,
      );
    circle(0.16, -0.045, 0.049, powered ? gold : mint);
  } else {
    if (sideView) {
      box(-0.24, -0.11, 0.13, 0.21, 0.04, dark);
      c.save();
      c.translate(0.12, 0);
      c.scale(0.71, 1);
    }
    box(-0.255, -0.15, 0.51, 0.24, 0.075, dark);
    box(-0.21, -0.19, 0.22, 0.019, 0.01, '#8edac0');
    for (const side of [-1, 1]) {
      if (sideView && side === -1) continue;
      const x = side * 0.127 + gaze.x * (facing === 'W' ? -0.05 : 0.05),
        y =
          -0.039 +
          gaze.y * 0.032 +
          (mood === 'curious' && side < 0 ? 0.025 : 0);
      if (mood === 'dizzy') {
        ring(x, y, 0.045, mint, 0.018);
        circle(x + 0.01, y, 0.012, gold);
      } else if (
        closed ||
        mood === 'sleepy' ||
        mood === 'happy' ||
        mood === 'proud' ||
        (look?.eyes === 'wink' && side < 0)
      ) {
        const arch =
          !closed && (mood === 'happy' || mood === 'proud') ? 0.032 : 0;
        stroke(
          [x - 0.04, y + 0.012, x, y + 0.012 - arch, x + 0.04, y + 0.012],
          mint,
          0.067,
        );
      } else {
        box(
          x - 0.053,
          y - Math.max(0.09, eye) * 0.5,
          sideView ? 0.16 : 0.106,
          Math.max(0.09, eye),
          look?.eyes === 'square' ? 0.003 : 0.03,
          mint,
        );
        if (mood === 'worried')
          stroke(
            [
              x - 0.045,
              y - 0.045 - side * 0.018,
              x + 0.045,
              y - 0.045 + side * 0.018,
            ],
            mint,
            0.014,
          );
      }
      circle(side * 0.251, 0.105, 0.013, gold);
    }
    stroke(
      [-0.032, 0.035, 0, mood === 'surprised' ? 0.069 : 0.054, 0.032, 0.035],
      mint,
      0.012,
    );
    if (sideView) c.restore();
  }
  if (look?.toolArm) {
    const tip = look.toolOpen ? -0.48 : -0.29,
      y = look.toolOpen ? -0.24 : 0.14;
    stroke([-0.17, 0.19, -0.32, 0.06, tip, y], dark, 0.073);
    stroke([-0.17, 0.19, -0.32, 0.06, tip, y], gold, 0.041);
    circle(-0.32, 0.06, 0.042, mint);
    stroke([tip - 0.04, y - 0.06, tip, y, tip + 0.05, y - 0.03], mint, 0.023);
  }
  if (look?.gyro) {
    c.save();
    c.translate(sideView ? -0.16 : 0, 0.23);
    c.rotate(phase * Math.PI);
    for (const angle of [-0.72, 0.72]) {
      c.beginPath();
      c.ellipse(0, 0, 0.115, 0.047, angle, 0, Math.PI * 2);
      c.strokeStyle = angle < 0 ? gold : mint;
      c.lineWidth = 0.019;
      c.stroke();
    }
    circle(0, 0, 0.029, '#ffefa1');
    c.restore();
  }
  if (look?.eyes === 'goggles' && !back)
    for (const x of sideView ? [0.19] : [-0.12, 0.12])
      ring(x, -0.035, 0.09, gold, 0.027);
  if (look?.topper === 'scarf') {
    box(-0.2, 0.16, 0.4, 0.05, 0.02, '#b74f41');
    stroke(
      [-0.17, 0.18, -0.28, 0.25, -0.37, 0.24 + 0.035 * Math.sin(phase * 6)],
      '#c85d48',
      0.055,
    );
  }
  if (look?.topper === 'whistle') {
    box(0.09, -0.37, 0.07, 0.16, 0.02, gold);
    box(0.055, -0.38, 0.14, 0.04, 0.015, dark);
  }
  if (look?.eye || look?.lens) {
    const x = sideView ? 0.18 : 0.1;
    if (look.lens && sensing) {
      ring(x, -0.13, 0.12, '#baffef', 0.03);
      ring(x, -0.13, 0.16, '#6cebd7', 0.014);
    }
    circle(x, -0.13, 0.086, dark);
    ring(x, -0.13, 0.071, gold, 0.024);
    circle(x, -0.13, 0.049, '#55d3d5');
    circle(x - 0.016, -0.15, 0.016, '#f4ffff');
  }
  if (look?.topper === 'cap') box(-0.19, -0.26, 0.4, 0.07, 0.04, p.focus);
  if (look?.topper === 'leaf')
    stroke(
      [lean, -0.38, lean + 0.05, -0.45, lean + 0.09, -0.44, lean, -0.38],
      body,
      0.028,
    );
  if (look?.topper === 'propeller')
    stroke([lean - 0.13, -0.405, lean + 0.12, -0.365], gold, 0.032);
  if (look?.topper === 'antenna') ring(lean, -0.382, 0.075, gold, 0.012);
}

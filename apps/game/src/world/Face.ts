import type { Look, Mood } from '@codeforge/content';
import { shapes, canvasPalette } from './bolt';
import { expression } from './expression';
export function drawFace(
  canvas: HTMLCanvasElement,
  mood: Mood,
  closed: boolean,
  look?: Look,
) {
  const c = canvas.getContext('2d');
  if (!c) return;
  c.setTransform(canvas.width, 0, 0, canvas.height, 0, 0);
  c.clearRect(0, 0, 1, 1);
  c.translate(0.5, 0.5);
  const { box, circle, ring, stroke } = shapes(c),
    p = canvasPalette(canvas),
    body = look?.body ?? '#24978a',
    gold = '#ffbd55',
    dark = '#153840',
    mint = '#acffe3';
  const [lean, hand, eye] = expression[mood];
  if (look?.trail)
    for (let i = 0; i < 3; i++)
      circle(-0.28 - i * 0.055, 0.31 - i * 0.04, 0.025 - i * 0.004, look.trail);
  if (look?.gyro) ring(0, 0.02, 0.34, gold, 0.05);
  box(-0.2, 0.26, 0.16, 0.15, 0.055, dark);
  box(0.04, 0.26, 0.16, 0.15, 0.055, dark);
  box(-0.195, 0.12, 0.39, 0.22, 0.09, dark);
  box(-0.175, 0.13, 0.35, 0.18, 0.07, body);
  box(-0.09, 0.18, 0.18, 0.065, 0.023, gold);
  circle(0.12, 0.19, 0.016, mint);
  for (const side of [-1, 1]) {
    const y = hand + (side === -1 && mood === 'curious' ? 0.14 : 0);
    stroke([side * 0.17, 0.18, side * 0.28, 0.18, side * 0.33, y], dark, 0.052);
    box(side * 0.33 - 0.047, y - 0.05, 0.095, 0.1, 0.035, gold);
  }
  stroke([-0.02, -0.22, -0.025, -0.32, lean, -0.37], dark, 0.035);
  circle(lean, -0.38, 0.055, dark);
  circle(lean, -0.388, 0.041, gold);
  box(-0.31, -0.225, 0.62, 0.405, 0.105, dark);
  box(-0.29, -0.214, 0.58, 0.366, 0.09, body);
  box(-0.255, -0.15, 0.51, 0.24, 0.075, dark);
  box(-0.21, -0.19, 0.22, 0.019, 0.01, '#8edac0');
  for (const side of [-1, 1]) {
    const x = side * 0.127,
      y = -0.039 + (mood === 'curious' && side < 0 ? 0.025 : 0);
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
        0.022,
      );
    } else {
      box(
        x - 0.033,
        y - eye * 0.5,
        0.066,
        eye,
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
  if (look?.eye) circle(0, -0.17, 0.027, gold);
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

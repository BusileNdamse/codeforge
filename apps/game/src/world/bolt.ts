import { expression } from './expression';
import type { Mood } from '@codeforge/content';
import type { Look } from '@codeforge/content';
import type { Palette } from './drawWorld';
export function shapes(c: CanvasRenderingContext2D) {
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
    if (typeof c.roundRect === 'function') c.roundRect(x, y, w, h, r);
    else {
      const radius = Math.min(r, w / 2, h / 2);
      c.moveTo(x + radius, y);
      c.arcTo(x + w, y, x + w, y + h, radius);
      c.arcTo(x + w, y + h, x, y + h, radius);
      c.arcTo(x, y + h, x, y, radius);
      c.arcTo(x, y, x + w, y, radius);
      c.closePath();
    }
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
export function drawBolt(
  c: CanvasRenderingContext2D,
  p: Palette,
  waving = false,
  phase = 0,
  query = false,
  look?: Look,
  mood: Mood = 'idle',
  blink = false,
) {
  const { box, stroke, circle, ring } = shapes(c);
  if (look?.motor !== false) {
    box(-0.22, -0.31, 0.42, 0.14, 0.06, p.ink);
    box(-0.22, 0.17, 0.42, 0.14, 0.06, p.ink);
  }
  box(-0.3, -0.24, 0.6, 0.48, 0.12, look?.body ?? p.teal);
  // The two dark treads above are the Motor Core. The spinner mounts behind the visor.
  if (look?.gyro) ring(-0.2, 0, 0.16, p.accent, 0.052);
  if (look?.eye) circle(-0.03, -0.18, 0.055, p.focus);
  const [lean, hand, eye] = expression[mood];
  stroke([-0.17, -0.18, -0.24 + lean, -0.33], p.ink, 0.027);
  circle(-0.24 + lean, -0.34, 0.045, p.accent);
  stroke([-0.04, 0.18, 0.02 + hand, 0.3, 0.09 + hand, 0.3], p.accent, 0.045);
  switch (look?.topper) {
    case 'antenna':
      stroke([-0.12, -0.18, -0.16, -0.36], p.ink, 0.035);
      circle(-0.16, -0.38, 0.055, p.accent);
      break;
    case 'leaf':
      stroke(
        [-0.09, -0.2, -0.16, -0.32, -0.08, -0.4, -0.05, -0.3, -0.09, -0.2],
        p.teal,
        0.055,
      );
      break;
    case 'cap':
      box(-0.16, -0.33, 0.28, 0.15, 0.06, p.focus);
      stroke([-0.18, -0.23, 0.2, -0.23], p.ink, 0.045);
      break;
    case 'propeller':
      stroke([-0.08, -0.2, -0.08, -0.36], p.ink, 0.03);
      stroke([-0.26, -0.4, 0.12, -0.32], p.accent, 0.065);
      circle(-0.08, -0.36, 0.04, p.ink);
      break;
  }
  box(0.03, -0.16, 0.18, 0.32, 0.085, p.ink);
  if (mood === 'dizzy') {
    ring(0.13, -0.05, 0.065, p.paper, 0.018);
    circle(0.14, -0.05, 0.016, p.accent);
  } else if (
    blink ||
    mood === 'sleepy' ||
    mood === 'proud' ||
    mood === 'happy' ||
    look?.eyes === 'wink'
  )
    stroke([0.085, -0.05, 0.17, -0.05], p.paper, 0.032);
  else if (look?.eyes === 'square') box(0.07, -0.1, 0.1, 0.1, 0.01, p.paper);
  else {
    circle(0.14, -0.05, eye, p.paper);
    circle(0.16, -0.05, eye * 0.38, p.ink);
    if (mood === 'worried') stroke([0.09, -0.13, 0.17, -0.09], p.ink, 0.02);
  }
  stroke([0.34, -0.075, 0.42, 0, 0.34, 0.075], p.ink, 0.045);
  if (query) ring(0.12, -0.05, 0.085 + 0.07 * phase, p.accent, 0.035);
  if (waving)
    stroke(
      [-0.1, -0.18, -0.18, -0.37, -0.12 + phase * 0.12, -0.44],
      p.accent,
      0.07,
    );
}
export function canvasPalette(element: HTMLCanvasElement): Palette {
  const style = getComputedStyle(element);
  const token = (name: string) => style.getPropertyValue('--' + name).trim();
  return {
    ink: token('ink'),
    paper: token('paper'),
    teal: token('teal'),
    accent: token('accent'),
    muted: token('muted'),
    focus: token('focus'),
  };
}

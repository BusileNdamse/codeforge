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
export function drawBolt(
  c: CanvasRenderingContext2D,
  p: Palette,
  waving = false,
  phase = 0,
  query = false,
) {
  const { box, stroke, circle, ring } = shapes(c);
  box(-0.22, -0.31, 0.42, 0.14, 0.06, p.ink);
  box(-0.22, 0.17, 0.42, 0.14, 0.06, p.ink);
  box(-0.3, -0.24, 0.6, 0.48, 0.12, p.teal);
  box(0.03, -0.16, 0.18, 0.32, 0.085, p.ink);
  circle(0.125, -0.05, 0.055, p.paper);
  stroke([0.34, -0.075, 0.42, 0, 0.34, 0.075], p.ink, 0.045);
  if (query) ring(0.12, -0.05, 0.085 + 0.07 * phase, p.accent, 0.035);
  if (waving)
    stroke(
      [-0.1, -0.18, -0.18, -0.37, -0.12 + phase * 0.12, -0.44],
      p.accent,
      0.07,
    );
}
export function drawPortrait(canvas: HTMLCanvasElement, celebrate: boolean) {
  const c = canvas.getContext('2d');
  if (!c) return;
  const size = canvas.width;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, size, size);
  c.translate(size / 2, size / 2);
  c.scale(size * 0.98, size * 0.98);
  c.rotate(celebrate ? -0.2 : 0);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  drawBolt(
    c,
    {
      ink: '#192e34',
      paper: '#fff8e9',
      teal: '#087676',
      accent: '#ffbb4a',
      muted: '#45595d',
      focus: '#1859ae',
    },
    celebrate,
    1,
  );
}

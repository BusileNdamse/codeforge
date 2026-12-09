import { centered } from './personality';
import { drawCharacter } from './character';
import type { Position, Facing } from '@codeforge/engine';
export { shapes } from './shapes';
import type { Mood } from '@codeforge/content';
import type { Look } from '@codeforge/content';
import type { Palette } from './drawWorld';
export function drawBolt(
  c: CanvasRenderingContext2D,
  p: Palette,
  waving = false,
  phase = 0,
  query = false,
  look?: Look,
  mood: Mood = 'idle',
  blink = false,
  facing: Facing = 'S',
  powered = false,
  gaze: Position = centered,
) {
  c.save();
  drawCharacter(
    c,
    p,
    mood,
    blink,
    look,
    facing,
    waving,
    phase,
    powered,
    false,
    gaze,
    query,
  );
  c.restore();
  if (query) {
    c.beginPath();
    c.arc(0, -0.05, 0.38 + 0.07 * phase, 0, 2 * Math.PI);
    c.strokeStyle = p.accent;
    c.lineWidth = 0.025;
    c.stroke();
  }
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

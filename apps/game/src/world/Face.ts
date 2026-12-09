import { centered } from './personality';
import type { Position } from '@codeforge/engine';
import type { Look, Mood } from '@codeforge/content';
import { canvasPalette } from './bolt';
import { drawCharacter } from './character';
export function drawFace(
  canvas: HTMLCanvasElement,
  mood: Mood,
  closed: boolean,
  look?: Look,
  spark = false,
  phase = 0,
  waving = false,
  gaze: Position = centered,
  tilt = 0,
  stretch = 1,
  lift = 0,
) {
  const c = canvas.getContext('2d');
  if (!c) return;
  c.setTransform(canvas.width, 0, 0, canvas.height, 0, 0);
  c.clearRect(0, 0, 1, 1);
  c.translate(0.5, 0.5 - lift);
  c.rotate(tilt);
  c.scale(1 / stretch, stretch);
  drawCharacter(
    c,
    canvasPalette(canvas),
    mood,
    closed,
    look,
    'S',
    waving,
    phase,
    spark,
    spark,
    gaze,
  );
}

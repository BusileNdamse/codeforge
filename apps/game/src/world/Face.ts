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
) {
  const c = canvas.getContext('2d');
  if (!c) return;
  c.setTransform(canvas.width, 0, 0, canvas.height, 0, 0);
  c.clearRect(0, 0, 1, 1);
  c.translate(0.5, 0.5);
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
  );
}

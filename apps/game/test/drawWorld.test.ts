import { it, expect, vi } from 'vitest';
import { createWorld, worldSchema } from '@codeforge/engine';
import { drawTerrain, drawWorld, layoutWorld } from '../src/world/drawWorld';
import { interpolate } from '../src/play/interpolate';
it('centres square tiles and records terrain, symbols, goal, trail and robot at 2× density', () => {
  const state = createWorld(
    worldSchema.parse({
      schemaVersion: 1,
      map: ['.#oPbc'],
      robot: { x: 0, y: 0, facing: 'E' },
      goals: [{ type: 'reach', x: 3, y: 0 }],
    }),
  );
  const names = [
    'drawImage',
    'save',
    'restore',
    'setTransform',
    'clearRect',
    'translate',
    'scale',
    'rotate',
    'beginPath',
    'roundRect',
    'arc',
    'fill',
    'moveTo',
    'lineTo',
    'stroke',
  ];
  const calls = Object.fromEntries(names.map((n) => [n, vi.fn()]));
  const l = layoutWorld(600, 250, 6, 1, 2);
  expect([l.tile, l.ox, l.oy]).toEqual([94, 18, 78]);
  const scene = {
    state,
    ...interpolate(state, state, 1),
    trail: [
      { x: 0, y: 0, frameIndex: 0 },
      { x: 1, y: 0, frameIndex: 9 },
    ],
    index: 0,
    progress: 1,
    motion: false,
    colors: {
      ink: 'ink',
      paper: 'paper',
      teal: 'teal',
      accent: 'gold',
      muted: 'gray',
      focus: 'blue',
    },
  };
  const c = calls as unknown as CanvasRenderingContext2D;
  const layer = {} as HTMLCanvasElement;
  drawTerrain(c, l, state, scene.colors);
  drawWorld(c, l, scene, layer);
  expect(calls.drawImage).toHaveBeenCalledWith(layer, 0, 0);
  expect(calls.setTransform).toHaveBeenCalledWith(2, 0, 0, 2, 0, 0);
  expect(calls.translate).toHaveBeenCalledWith(18, 78);
  expect(calls.roundRect).toHaveBeenCalledWith(1.055, 0.065, 0.89, 0.78, 0.065);
  expect(calls.arc).toHaveBeenCalledWith(2.5, 0.52, 0.32, 0, 2 * Math.PI);
  expect(calls.arc).toHaveBeenCalledWith(3.5, 0.5, 0.32, 0, 2 * Math.PI);
  expect(calls.arc).toHaveBeenCalledWith(0.5, 0.74, 0.055, 0, 2 * Math.PI);
  expect(calls.arc).not.toHaveBeenCalledWith(1.5, 0.74, 0.055, 0, 2 * Math.PI);
  expect(calls.translate).toHaveBeenCalledWith(4.5, 0.5);
  expect(calls.translate).toHaveBeenCalledWith(5.5, 0.5);
  expect(calls.lineTo).toHaveBeenCalledWith(0.17, 0.17);
  expect(calls.rotate).toHaveBeenCalledWith(0);
  expect(calls.save?.mock.calls.length).toBe(calls.restore?.mock.calls.length);
});

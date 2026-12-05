import { it, expect, vi } from 'vitest';
import {
  applyAction,
  createWorld,
  worldSchema,
  type WorldState,
  type Action,
} from '@codeforge/engine';
import { drawTerrain, drawWorld, layoutWorld } from '../src/world/drawWorld';
import { interpolate } from '../src/play/interpolate';
function recording() {
  const names = [
    'drawImage',
    'fillText',
    'save',
    'restore',
    'setLineDash',
    'strokeRect',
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
  return Object.fromEntries(names.map((n) => [n, vi.fn()]));
}
it('centres square tiles and records terrain, symbols, goal, trail and robot at 2× density', () => {
  const state = createWorld(
    worldSchema.parse({
      schemaVersion: 1,
      map: ['.#oPbc'],
      robot: { x: 0, y: 0, facing: 'E' },
      goals: [{ type: 'reach', x: 3, y: 0 }],
    }),
  );
  const calls = recording();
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

const colors = {
  ink: 'ink',
  paper: 'paper',
  teal: 'teal',
  accent: 'gold',
  muted: 'gray',
  focus: 'blue',
};
function recordScene(state: WorldState) {
  const calls = recording(),
    c = calls as unknown as CanvasRenderingContext2D;
  const layout = layoutWorld(600, 200, state.tiles[0]!.length, 1, 2);
  drawWorld(
    c,
    layout,
    {
      state,
      ...interpolate(state, state, 1),
      index: 0,
      trail: [],
      progress: 1,
      motion: false,
      colors,
    },
    {} as HTMLCanvasElement,
  );
  return { calls, layout, c };
}
it('marks positioned goals and delivered crates and leaves collected battery tiles plain', () => {
  const start = createWorld(
    worldSchema.parse({
      schemaVersion: 1,
      map: ['.b.cPP.'],
      robot: { x: 0, y: 0, facing: 'E' },
      goals: [
        { type: 'reach', x: 6, y: 0 },
        { type: 'wave', x: 5, y: 0 },
        { type: 'collect_all_batteries' },
        { type: 'deliver_all_crates' },
      ],
    }),
  );
  const { calls } = recordScene(start);
  for (const x of [6, 5])
    expect(calls.arc).toHaveBeenCalledWith(x + 0.5, 0.5, 0.32, 0, Math.PI * 2);
  for (const x of [1, 4])
    expect(calls.arc).not.toHaveBeenCalledWith(
      x + 0.5,
      0.5,
      0.32,
      0,
      Math.PI * 2,
    );
  expect(calls.roundRect).toHaveBeenCalledWith(5.42, 0.48, 0.19, 0.16, 0.07);
  const actions: Action[] = [
    'move_forward',
    'pick_up',
    'move_forward',
    'move_forward',
    'pick_up',
    'move_forward',
    'drop',
    'move_forward',
    'wave',
    'move_forward',
  ];
  const end = actions.reduce((s, a) => applyAction(s, a).state, start);
  expect(end.status).toBe('success');
  const { calls: done } = recordScene(end);
  for (const x of [4, 5, 6])
    expect(done.moveTo).toHaveBeenCalledWith(x + 0.65, 0.16);
  expect(done.moveTo).not.toHaveBeenCalledWith(1.65, 0.16);
});
it.each([
  ['drop', '?'],
  ['move_forward', '!'],
] as const)('draws the %s bubble at CSS-pixel scale', (action, glyph) => {
  const state = applyAction(
    createWorld(
      worldSchema.parse({
        schemaVersion: 1,
        map: ['.o'],
        robot: { x: 0, y: 0, facing: 'E' },
        goals: [{ type: 'wave' }],
      }),
    ),
    action,
  ).state;
  const { c, calls, layout: l } = recordScene(state);
  expect(c.font).toBe('bold ' + l.tile * 0.26 + 'px sans-serif');
  expect(calls.fillText).toHaveBeenCalledWith(
    glyph,
    l.ox + (state.robot.x + 0.78) * l.tile,
    l.oy + (0.18 + 0.012) * l.tile,
  );
});

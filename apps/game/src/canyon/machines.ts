import type { Room } from '@codeforge/content';
import { shapes } from '../world/shapes';
export { loopCanyon } from '@codeforge/content/loop-canyon';
export function canyonMachine(
  c: CanvasRenderingContext2D,
  room: Room,
  light: number,
  time: number,
  reduced: boolean,
) {
  const { box, stroke, circle } = shapes(c);
  const accent =
    room.theme === 'amethyst'
      ? '#d2c0ff'
      : room.theme === 'mesa'
        ? '#a9ffdf'
        : '#ffe789';
  const trim =
    room.theme === 'amethyst'
      ? '#be7996'
      : room.theme === 'mesa'
        ? '#ce866b'
        : '#de8558';
  const ink = '#122c39',
    steel = '#a9c1c4',
    off = '#455660',
    gold = '#ffd484';
  const live = light > 0.01,
    power = live ? accent : off,
    spin = reduced ? 0 : time,
    progress = light;
  c.save();
  c.translate(room.mount[0] + 0.5, room.mount[1] + 0.5);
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
      c.translate(0, -0.12);
      c.rotate(spin * 4 * progress);
      for (let i = 0; i < (room.machine === 'turbine' ? 3 : 8); i++) {
        c.rotate((Math.PI * 2) / (room.machine === 'turbine' ? 3 : 8));
        stroke([0, 0, 0.05, -0.3], power, 0.06);
      }
      circle(0, 0, 0.055, steel);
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
  }
  c.restore();
}

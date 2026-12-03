import { createWorld, worldSchema } from '@codeforge/engine';
import corridor from './worlds/corridor.json';
import batteries from './worlds/battery-hunt.json';
import crates from './worlds/crate-delivery.json';
function level(name: string, goal: string, data: unknown, source: string) {
  const definition = worldSchema.parse(data);
  return { name, goal, definition, initial: createWorld(definition), source };
}
export const levels = [
  level(
    'Corridor',
    'Reach the ring at the end of the corridor.',
    corridor,
    'for i in range(2):\n    move()',
  ),
  level(
    'Battery hunt',
    'Collect both batteries.',
    batteries,
    'while path_clear():\n    move()\n    if on_battery():\n        pick_up()\nturn_right()\nmove()\npick_up()',
  ),
  level(
    'Crate delivery',
    'Carry the crate to the delivery pad.',
    crates,
    'move()\npick_up()\nfor i in range(2):\n    move()\ndrop()',
  ),
  level(
    'Hole crossing',
    'Find a safe path around the hole.',
    {
      schemaVersion: 1,
      map: ['....', '.o..', '....'],
      robot: { x: 0, y: 1, facing: 'E' },
      goals: [{ type: 'reach', x: 2, y: 1 }],
    },
    'turn_left()\nmove()\nturn_right()\nmove()\nmove()\nturn_right()\nmove()',
  ),
];

// Only the instrumented evidence build includes the 16×16 endurance course.
if (import.meta.env.MODE === 'benchmark') {
  const map = Array.from({ length: 16 }, (_, y) =>
    Array.from({ length: 16 }, (_, x) =>
      y < 8 && (x + y) % 2 === 1 ? 'b' : '.',
    ).join(''),
  );
  const rows = Array.from({ length: 8 }, (_, y) => {
    const turn = y % 2 ? 'turn_left()' : 'turn_right()';
    return (
      'for i in range(7):\n    move()\n    pick_up()\n    move()\nmove()\npick_up()' +
      (y === 7 ? '' : '\n' + turn + '\nmove()\n' + turn)
    );
  });
  levels.push(
    level(
      'Endurance course',
      'Collect the batteries in eight rows.',
      {
        schemaVersion: 1,
        map,
        robot: { x: 0, y: 0, facing: 'E' },
        goals: [{ type: 'collect_all_batteries' }],
        maxActions: 400,
      },
      'if True:\n    pass\n' + rows.join('\n'),
    ),
  );
}

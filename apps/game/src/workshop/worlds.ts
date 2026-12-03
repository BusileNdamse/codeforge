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

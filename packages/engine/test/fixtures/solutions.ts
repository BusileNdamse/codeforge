import type { Action } from '../../src';
import corridor from './corridor.json';
import hunt from './battery-hunt.json';
import delivery from './crate-delivery.json';
export const solutions = [
  {
    name: 'straight corridor',
    world: corridor,
    actions: ['move_forward', 'move_forward'],
  },
  {
    name: 'battery hunt',
    world: hunt,
    actions: [
      'move_forward',
      'pick_up',
      'move_forward',
      'turn_right',
      'move_forward',
      'pick_up',
    ],
  },
  {
    name: 'crate delivery',
    world: delivery,
    actions: [
      'move_forward',
      'pick_up',
      'move_forward',
      'move_forward',
      'drop',
    ],
  },
] satisfies { name: string; world: unknown; actions: Action[] }[];

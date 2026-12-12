import type { MistakeKind } from '../../src/play/mistake';
export const recordings: Record<MistakeKind, { id: string; source: string }> = {
  wrongNumber: {
    id: 'factory-10',
    source:
      'def walk(steps):\n    for i in range(steps):\n        move()\nwalk(2)\nwave()',
  },
  fixedCount: {
    id: 'factory-10',
    source:
      'def walk(steps):\n    for i in range(2):\n        move()\nwalk(3)\nwave()',
  },
  madeBody: {
    id: 'factory-04',
    source:
      'def feed():\n    move()\n    wave()\n    wave()\nfeed()\nturn_right()\nfeed()\nturn_right()\nfeed()',
  },
  madeCount: {
    id: 'factory-02',
    source: 'def hop():\n    move()\n    move()\n    pick_up()\nhop()',
  },
  madePlace: {
    id: 'factory-02',
    source:
      'def hop():\n    move()\n    move()\n    pick_up()\nturn_right()\nhop()',
  },
  turn: { id: 'lab-05', source: 'move()\nmove()\nturn_right()\nmove()' },
  short: { id: 'lab-03', source: 'move()\nmove()' },
  long: { id: 'lab-08', source: 'move()\nmove()' },
  wall: { id: 'lab-03', source: 'move()\nmove()\nmove()\nmove()' },
  hole: { id: 'lab-10', source: 'move()' },
  repeatCount: { id: 'can-01', source: 'for i in range(4):\n    move()' },
  repeatBody: { id: 'can-03', source: 'for i in range(3):\n    move()' },
  grab: { id: 'lab-07', source: 'move()\nmove()\nturn_right()\nmove()' },
  drop: { id: 'lab-11', source: 'move()\npick_up()\nmove()\nmove()' },
  sensor: {
    id: 'grove-02',
    source: 'move()\nif path_clear():\n    pick_up()\nmove()\nmove()',
  },
  while: { id: 'grove-08', source: 'while at_goal():\n    move()\nwave()' },
};

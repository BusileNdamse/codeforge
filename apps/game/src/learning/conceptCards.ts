import type { Concept } from '@codeforge/learning';
export const cards: Record<Concept, [string, string, string[], string]> = {
  'function.define': [
    'Routines',
    'Name a group of moves. Fix it once to change every use.',
    ['Make a block', 'Use the block'],
    'function',
  ],
  'function.param': [
    'Number slots',
    'One routine can take a different number each time.',
    ['Walk 2', 'Walk 4'],
    'parameter',
  ],
  'condition.branch': [
    'Decisions',
    'An if checks the world. Else chooses the other path.',
    ['If the path is clear', '　Move', 'Else', '　Turn right'],
    'condition',
  ],
  'loop.while': [
    'Checking again',
    'A while keeps checking before its next turn.',
    ['While not at the goal', 'Move'],
    'while loop',
  ],
  seq: [
    'Program',
    'A list of instructions is called a program.',
    ['Move', 'Wave'],
    'program',
  ],
  turn: [
    'Turning',
    'A turn changes which way {robot} faces before the next move.',
    ['Turn right', 'Move'],
    'orientation',
  ],
  collect: [
    'Collecting',
    'Move onto a battery before picking it up.',
    ['Move', 'Pick up'],
    'sequence',
  ],
  carry: [
    'Carrying',
    '{robot} can hold a box while travelling to the stripes.',
    ['Pick up', 'Move', 'Drop'],
    'state',
  ],
  avoid: [
    'Avoiding holes',
    'Trace a safe path before sending {robot} across the room.',
    ['Turn left', 'Move'],
    'path planning',
  ],
  'debug.find': [
    'Finding a bug',
    'Step through a plan to find where {robot} first goes off course.',
    ['Move', 'Turn left'],
    'tracing',
  ],
  'debug.fix': [
    'Fixing a bug',
    'Swap the wrong block and run the plan to check your fix.',
    ['Turn right', 'Move'],
    'debugging',
  ],
  'loop.repeat': [
    'Loops',
    'Doing something again without writing it again.',
    ['Repeat 3', '　Move'],
    'loop',
  ],
  'loop.pattern': [
    'Repeating a pattern',
    'Put the whole repeating group inside one loop.',
    ['Repeat 3', '　Move', '　Pick up'],
    'loop body',
  ],
  'loop.nested': [
    'Loops inside loops',
    'The inner loop finishes each time the outer loop runs.',
    ['Repeat 2', '　Repeat 3', '　　Move'],
    'nested loop',
  ],
};
export const trickyOptions = [
  ['turning', 'counting steps', 'finding the bug', 'carrying boxes', 'nothing'],
  [
    'choosing the count',
    'what goes inside the loop',
    'loops inside loops',
    'finding the bug',
    'nothing',
  ],
  ['choosing a sensor', 'when to stop', 'testing another world', 'nothing'],
  ['naming a move', 'using a number', 'fixing a routine', 'nothing'],
];

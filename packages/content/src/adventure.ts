export const brainParts = [
  [
    'Instructions',
    'Awakening Lab',
    'Doing steps in order.',
    'Space rovers follow instructions sent from Earth.',
  ],
  [
    'Repeating',
    'Loop Canyon',
    'Doing things again without extra blocks.',
    'A washing machine repeats its spin cycle.',
  ],
  [
    'Sensing',
    'Sensor Grove',
    "Noticing what's around me.",
    'Memorising a path is like remembering only your examples. AI builders test a rule on examples the computer has never seen.',
  ],
  [
    'Routines',
    'Automation Factory',
    'Building my own new commands.',
    'Apps, games and robots are built from small named parts that are used again and again. Fix one part and everything that uses it gets better.',
  ],
  [
    'Remembering',
    'Data Plains',
    'Keeping track of things.',
    'A lift remembers which floors people have chosen.',
  ],
  [
    'Deciding',
    'Decision City',
    'Choosing what to do.',
    'Traffic lights choose when waiting cars can go.',
  ],
  [
    'Learning',
    'Learning Peaks',
    "Learning from examples, by myself. That's AI!",
    'Phones that recognise faces, and apps that understand speech, learned from lots of examples.',
  ],
] as const;
export const discoveries = {
  'can-01': ['washer', 'Washing machine', 'robots.washer'],
  'can-04': ['welder', 'Factory robot arm', 'robots.welder'],
  'can-09': ['cartoon', 'Animation', 'robots.cartoon'],
  'can-boss': ['training', 'AI training', 'robots.training'],
  'lab-03': ['rover', 'Mars rover', 'robots.rover'],
  'lab-04': ['warehouse', 'Warehouse robot', 'robots.warehouse'],
  'lab-06': ['moth', 'Debugging', 'robots.moth'],
  'lab-07': ['vacuum', 'Robot vacuum', 'robots.vacuum'],
  'lab-11': ['delivery', 'Delivery robot', 'robots.delivery'],
  'lab-boss': ['city', 'City of lights', 'robots.city'],
} as const;
export type DiscoveryKey = keyof typeof discoveries;
export function hasDiscovery(id: string): id is DiscoveryKey {
  return Object.prototype.hasOwnProperty.call(discoveries, id);
}
export const endingLines = [
  ['Power restored!', 'The Forge Lab is awake.'],
  [
    'A spark of learning',
    'Wait... I knew that was a battery.',
    'Nobody told me!',
    'Is this... learning?',
  ],
  ['Instructions learned', 'One new connection flickers.'],
  ['Gyro Spinner installed!', 'New block: repeat'],
  ['Next stop: Loop Canyon', 'Something’s out there. Let’s go!'],
] as const;
export const themes = {
  opening: {
    bpm: 84,
    gain: 0.22,
    roots: [330, 392, 349, 330, 392, 440, 494, 523],
    motif: [1, 0, 1.5, 1.2, 0, 1.5, 0, 1.25],
  },
  map: {
    bpm: 92,
    gain: 0.2,
    roots: [392, 330, 349, 392, 440, 392, 349, 330],
    motif: [1, 0, 1.25, 1.5, 0, 1.25, 1.125, 0],
  },
  level: {
    bpm: 112,
    gain: 0.13,
    roots: [392, 349, 392, 440, 392, 349, 330, 349],
    motif: [1, 0, 1.5, 0, 1.25, 1.5, 0, 1.125],
  },
  boss: {
    bpm: 138,
    gain: 0.24,
    roots: [330, 330, 392, 440, 349, 392, 440, 494],
    motif: [1, 1.5, 1, 1.25, 1.5, 1.25, 1.75, 1.5],
  },
} as const;
export type Theme = keyof typeof themes;

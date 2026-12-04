import type { LevelDefinition } from './level';
export const modules = {
  motor: {
    name: 'Motor Core',
    description: 'Lets Bolt move, turn, lift, drop and wave.',
    gives: ['move', 'turn_left', 'turn_right', 'pick_up', 'drop', 'wave'],
  },
  gyro: {
    name: 'Gyro Spinner',
    description: 'Lets Bolt repeat a group of blocks in Region 2.',
    gives: ['repeat'],
  },
  eye: {
    name: 'Eye Sensor',
    description: 'Lets Bolt check the path and look for items.',
    gives: [
      'path_clear',
      'on_battery',
      'on_crate',
      'carrying_crate',
      'at_goal',
    ],
  },
} as const;
export type ModuleId = keyof typeof modules;
export type Kind = 'body' | 'topper' | 'eyes' | 'trail';
export type Currency = 'credits' | 'crystals';
export interface Item {
  id: string;
  name: string;
  kind: Kind;
  value: string;
  currency: Currency;
  price: number;
}
function item(
  id: string,
  name: string,
  kind: Kind,
  value: string,
  price: number,
  currency: Currency = 'credits',
): Item {
  return { id, name, kind, value, price, currency };
}
export const shop = [
  item('coral', 'Coral shell', 'body', '#c85444', 20),
  item('sky', 'Sky shell', 'body', '#3685aa', 30),
  item('plum', 'Plum shell', 'body', '#925696', 40),
  item('antenna', 'Spring antenna', 'topper', 'antenna', 25),
  item('leaf', 'Little leaf', 'topper', 'leaf', 30),
  item('cap', 'Captain’s cap', 'topper', 'cap', 45),
  item('wink', 'Winking eye', 'eyes', 'wink', 20),
  item('square', 'Square eye', 'eyes', 'square', 35),
  item('amber', 'Amber trail', 'trail', '#ba7200', 40),
  item('blue', 'Ocean trail', 'trail', '#266697', 60),
  item('propeller', 'Propeller', 'topper', 'propeller', 1, 'crystals'),
  item('gold', 'Golden shell', 'body', '#d39518', 2, 'crystals'),
  item('violet', 'Violet trail', 'trail', '#993fa6', 3, 'crystals'),
  item('goggles', 'Explorer goggles', 'eyes', 'goggles', 35),
  item('scarf', 'Canyon scarf', 'topper', 'scarf', 30),
  item('desert', 'Desert-orange shell', 'body', '#d47437', 30),
  item('whistle', 'Train-whistle topper', 'topper', 'whistle', 1, 'crystals'),
];
export interface Companion {
  modules: ModuleId[];
  equipped: Partial<Record<Kind, string>>;
  owned: string[];
}
export const newCompanion = (): Companion => ({
  modules: ['motor'],
  equipped: {},
  owned: [],
});
export type Wallet = Record<Currency, number>;
export function appearance(c: Companion) {
  const value = (kind: Kind) =>
    shop.find((i) => i.id === c.equipped[kind] && i.kind === kind)?.value;
  return {
    body: value('body'),
    topper: value('topper'),
    eyes: value('eyes'),
    trail: value('trail'),
    gyro: c.modules.includes('gyro'),
    eye: c.modules.includes('eye'),
    motor: c.modules.includes('motor'),
  };
}
export type Look = ReturnType<typeof appearance>;
export function predictionReward(
  eligible: boolean,
  correct: boolean,
  alreadyEarned: boolean,
) {
  return eligible && correct && !alreadyEarned ? 1 : 0;
}
export function rewards(previous: number, stars: number, boss: boolean) {
  if (![previous, stars].every((n) => Number.isInteger(n) && n >= 0 && n <= 3))
    throw RangeError('Invalid star count');
  const first = previous === 0 && stars > 0;
  const clearCredits = first ? (boss ? 30 : 10) : 0,
    starCredits = 5 * Math.max(0, stars - previous);
  const starCrystal = Number(previous < 3 && stars === 3),
    bossCrystals = first && boss ? 2 : 0;
  return {
    clearCredits,
    starCredits,
    starCrystal,
    bossCrystals,
    credits: clearCredits + starCredits,
    crystals: starCrystal + bossCrystals,
  };
}
export type Rewards = ReturnType<typeof rewards> & {
  predictionCrystal?: number;
};
export function skills(
  levels: readonly LevelDefinition[],
  best: Readonly<Partial<Record<string, number>>>,
) {
  const groups: [string, string[]][] = [
    ['Moving', ['seq', 'turn']],
    ['Collecting', ['collect', 'carry']],
    ['Fixing bugs', ['debug.']],
    ['Repeating', ['loop.']],
    ['Sensing', ['sense.']],
  ];
  return groups.map(([label, tags]) => {
    const related = levels.filter((l) =>
      l.concepts.some((c) =>
        tags.some((t) => c === t || (t.endsWith('.') && c.startsWith(t))),
      ),
    );
    return {
      name: String(label),
      value: related.length
        ? related.reduce((sum, l) => sum + (best[l.id] ?? 0), 0) /
          (3 * related.length)
        : null,
    };
  });
}

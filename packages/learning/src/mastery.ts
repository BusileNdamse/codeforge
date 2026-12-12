export const concepts = [
  'seq',
  'function.define',
  'function.param',
  'turn',
  'collect',
  'carry',
  'avoid',
  'condition.branch',
  'loop.while',
  'debug.find',
  'debug.fix',
  'loop.repeat',
  'loop.pattern',
  'loop.nested',
] as const;
export type Concept = (typeof concepts)[number];
export interface Parameters {
  pInit: number;
  pLearn: number;
  pSlip: number;
  pGuess: number;
}
export const parameters: {
  defaults: Parameters;
  concepts: Partial<Record<Concept, Partial<Parameters>>>;
} = {
  defaults: { pInit: 0.2, pLearn: 0.15, pSlip: 0.1, pGuess: 0.2 },
  concepts: {},
};
export type Mastery = Record<
  Concept,
  { probability: number; observations: number }
>;
export function initialMastery(table = parameters): Mastery {
  return Object.fromEntries(
    concepts.map((c) => [
      c,
      {
        probability: table.concepts[c]?.pInit ?? table.defaults.pInit,
        observations: 0,
      },
    ]),
  ) as Mastery;
}
export function masteryOf(mastery: Mastery, concept: Concept) {
  return mastery[concept].probability;
}
export function isMastered(mastery: Mastery, concept: Concept) {
  return masteryOf(mastery, concept) >= 0.85;
}
export function observe(
  mastery: Mastery,
  concept: Concept,
  correct: boolean,
  table = parameters,
): Mastery {
  const { pSlip, pGuess, pLearn } = {
    ...table.defaults,
    ...table.concepts[concept],
  };
  const prior = masteryOf(mastery, concept);
  const known = prior * (correct ? 1 - pSlip : pSlip);
  const unknown = (1 - prior) * (correct ? pGuess : 1 - pGuess);
  const posterior = known + unknown === 0 ? prior : known / (known + unknown);
  const updated = posterior + (1 - posterior) * pLearn;
  return {
    ...mastery,
    [concept]: {
      probability: correct ? updated : Math.min(prior, updated),
      observations: mastery[concept].observations + 1,
    },
  };
}
export function observation(
  solved: boolean,
  failures: number,
  hints: number,
): boolean | null {
  if (!solved && failures < 2) return null;
  return solved && failures <= 1 && hints <= 1;
}
export function skillsFromMastery(mastery: Mastery) {
  const groups: [string, Concept[]][] = [
    ['Moving', ['seq', 'turn']],
    ['Collecting', ['collect', 'carry']],
    ['Fixing bugs', ['debug.find', 'debug.fix']],
    ['Repeating', ['loop.repeat', 'loop.pattern', 'loop.nested']],
    ['Sensing', ['condition.branch', 'loop.while']],
  ];
  return groups.map(([name, tags]) => ({
    name,
    value:
      tags.length &&
      (name !== 'Sensing' || tags.some((c) => mastery[c].observations > 0))
        ? tags.reduce((n, c) => n + masteryOf(mastery, c), 0) / tags.length
        : null,
  }));
}

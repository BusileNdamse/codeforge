export interface SnackObject {
  shape: 'tube' | 'cube' | 'ball' | 'flat';
  colour: 'yellow' | 'blue' | 'red' | 'grey';
  mark: 'lightning' | 'none';
}
export interface Example {
  object: SnackObject;
  snack: boolean;
}
export type Rule = Partial<SnackObject> | null;
export interface LessonResult {
  rule: Rule;
  count: number;
  corrected: boolean;
}
export const features = ['shape', 'colour', 'mark'] as const;
export function learnRule(examples: readonly Example[]): Rule {
  let rule: Rule = null;
  for (const { object, snack } of examples) {
    if (!snack) continue;
    if (!rule) {
      rule = { shape: object.shape, colour: object.colour, mark: object.mark };
      continue;
    }
    for (const feature of features)
      if (rule[feature] !== object[feature]) delete rule[feature];
  }
  return rule;
}
export function predict(rule: Rule, object: SnackObject) {
  return (
    rule !== null &&
    features.every((k) => rule[k] === undefined || rule[k] === object[k])
  );
}
export const ruleWords = {
  empty: 'nothing yet',
  all: 'anything',
  shape: {
    tube: 'tube-shaped',
    cube: 'cube-shaped',
    ball: 'ball-shaped',
    flat: 'flat-shaped',
  },
  colour: { yellow: 'yellow', blue: 'blue', red: 'red', grey: 'grey' },
  mark: { none: 'without a mark', lightning: 'with a lightning mark' },
};
export function describeRule(rule: Rule, translate = (value: string) => value) {
  if (!rule) return translate(ruleWords.empty);
  const parts = features.flatMap((feature) => {
    const values: Readonly<Record<string, string>> = ruleWords[feature];
    const key = rule[feature];
    return key ? [translate(values[key]!)] : [];
  });
  return parts.join(', ') || translate(ruleWords.all);
}

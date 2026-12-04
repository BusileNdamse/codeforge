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
export function describeRule(rule: Rule) {
  if (!rule) return 'nothing yet';
  return (
    [
      rule.shape && rule.shape + '-shaped',
      rule.colour,
      rule.mark &&
        (rule.mark === 'none' ? 'without a mark' : 'with a lightning mark'),
    ]
      .filter(Boolean)
      .join(', ') || 'anything'
  );
}

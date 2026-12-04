import { describe, it, expect } from 'vitest';
import {
  learnRule,
  predict,
  describeRule,
  features,
  type SnackObject,
} from '../src/snacks';
const objects: SnackObject[] = [];
for (const shape of ['tube', 'cube', 'ball', 'flat'] as const)
  for (const colour of ['yellow', 'blue', 'red', 'grey'] as const)
    for (const mark of ['lightning', 'none'] as const)
      objects.push({ shape, colour, mark });
describe('Find-S', () => {
  it('keeps negative examples out of the shared snack features', () => {
    const battery = objects[0]!;
    expect(
      describeRule(
        learnRule([
          { object: battery, snack: true },
          { object: objects[9]!, snack: false },
        ]),
      ),
    ).toBe('tube-shaped, yellow, with a lightning mark');
    expect(
      predict(learnRule([{ object: battery, snack: false }]), battery),
    ).toBe(false);
  });
  it('generalisation only removes constraints and accepts every positive example', () => {
    for (const a of objects)
      for (const b of objects)
        for (const c of objects) {
          const examples = [a, b].map((object) => ({ object, snack: true }));
          const old = learnRule(examples)!;
          const next = learnRule([...examples, { object: c, snack: true }])!;
          if (
            ![a, b, c].every((obj) => predict(next, obj)) ||
            !features.every((k) => next[k] === undefined || next[k] === old[k])
          )
            throw Error('Find-S property failed');
        }
  });
});

it('learns only features, even when the tray supplies display metadata', () => {
  const labelled = { ...objects[0]!, name: 'Yellow battery', truth: true };
  expect(learnRule([{ object: labelled, snack: true }])).toEqual(objects[0]);
  expect(describeRule(null)).toBe('nothing yet');
  expect(describeRule({})).toBe('anything');
});

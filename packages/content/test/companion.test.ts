import { initialMastery } from '@codeforge/learning';
import { it, expect } from 'vitest';
import fc from 'fast-check';
import { rewards, predictionReward, skills, shop } from '../src';
it('pays exactly the entitlement of each best result for arbitrary replay histories', () => {
  fc.assert(
    fc.property(
      fc.array(
        fc.tuple(
          fc.integer({ min: 0, max: 12 }),
          fc.integer({ min: 0, max: 3 }),
          fc.boolean(),
        ),
        { maxLength: 250 },
      ),
      (runs) => {
        const best = Array<number>(13).fill(0);
        const predicted = new Set<number>();
        let credits = 0,
          crystals = 0;
        for (const [i, s, correct] of runs) {
          const r = rewards(best[i]!, s, i === 12);
          credits += r.credits;
          crystals +=
            r.crystals + predictionReward(i >= 3, correct, predicted.has(i));
          if (i >= 3 && correct) predicted.add(i);
          best[i] = Math.max(best[i]!, s);
        }
        expect(credits).toBe(
          best.reduce(
            (sum, s, i) => sum + (s ? (i === 12 ? 30 : 10) + 5 * s : 0),
            0,
          ),
        );
        expect(crystals).toBe(
          best.filter((s) => s === 3).length +
            (best[12] ? 2 : 0) +
            new Set(
              runs
                .filter(([i, , correct]) => i >= 3 && correct)
                .map(([i]) => i),
            ).size,
        );
      },
    ),
    { numRuns: 500 },
  );
});
it('weights concept estimates and marks unavailable skills', () => {
  const mastery = initialMastery();
  mastery.seq = { observations: 1, probability: 0.8 };
  expect(skills(mastery).map((s) => s.value)).toEqual([
    0.5,
    0.2,
    0.2,
    expect.closeTo(0.2),
    null,
  ]);
  expect(new Set(shop.map((i) => i.id)).size).toBe(17);
});

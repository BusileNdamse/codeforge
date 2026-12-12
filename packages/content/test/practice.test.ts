import { factoryReviews } from '../src/automation-factory';
import { expect, it } from 'vitest';
import { groveReviews } from '../src/sensor-grove';
import { practicePuzzles } from '../src/practice';
import { regions, levelSchema, conceptTagSchema } from '../src';
import { prepare, simulate } from '@codeforge/runner';
import { programSize } from '@codeforge/lang';
import { fromSource, unrolledSize } from '@codeforge/blocks';
const campaign = Object.values(regions).flat();
it('covers each concept twice and every listed parent with unique worlds', () => {
  const reviews = [
    ...practicePuzzles.filter((l) => l.kind === 'review'),
    ...groveReviews,
    ...factoryReviews,
  ];
  for (const c of conceptTagSchema.options)
    expect(
      reviews.filter((l) => l.concepts.includes(c)).length,
    ).toBeGreaterThanOrEqual(2);
  expect(
    practicePuzzles
      .filter((l) => l.kind === 'easier')
      .map((l) => l.id)
      .sort(),
  ).toEqual(
    campaign.flatMap((l) => (l.easierVariant ? [l.easierVariant] : [])).sort(),
  );
  const signatures = reviews.map((l) => JSON.stringify(l.world));
  expect(new Set(signatures).size).toBe(signatures.length);
  for (const l of campaign)
    expect(signatures).not.toContain(JSON.stringify(l.world));
});
it.each(practicePuzzles)('$id validates, solves and fits its budget', (l) => {
  expect(levelSchema.parse(l)).toEqual(l);
  const run = (source: string) => {
    const prepared = prepare(source, {
      unlockedCommands: l.commands,
      features: l.features,
    });
    if (!prepared.ok) throw Error(JSON.stringify(prepared.errors));
    return {
      outcome: simulate(prepared, l.world).outcome.kind,
      size: programSize(prepared.program),
    };
  };
  expect(run(l.referenceSolution)).toEqual({
    size: l.starTarget,
    outcome: 'success',
  });
  expect(l.starTarget).toBeLessThanOrEqual(l.blockLimit);
  if (l.starterSource) {
    expect(run(l.starterSource).outcome).not.toBe('success');
    expect(l.bugKind).toBe('wrong');
    const starter = l.starterSource.split('\n');
    const reference = l.referenceSolution.split('\n');
    expect(starter).toHaveLength(reference.length);
    const edits = starter.filter((line, i) => line !== reference[i]);
    expect(edits).toHaveLength(1);
    expect(starter.map((line) => line.search(/\S/))).toEqual(
      reference.map((line) => line.search(/\S/)),
    );
  }
  if (l.features.includes('for')) {
    let id = 0;
    const doc = fromSource(l.referenceSolution, () => String(++id));
    if (!('doc' in doc)) throw Error(doc.unsupported);
    if (l.kind === 'review')
      expect(l.blockLimit).toBe(
        Math.min(l.starTarget + 1, unrolledSize(doc.doc) - 1),
      );
    expect(unrolledSize(doc.doc)).toBeGreaterThan(l.blockLimit);
  }
  const parent = campaign.find((p) => p.easierVariant === l.id);
  if (parent) {
    const area = (map: readonly string[]) => map.length * map[0]!.length;
    expect(area(l.world.map)).toBeLessThan(area(parent.world.map));
    const saving = parent.id === 'can-10' ? 0 : parent.id === 'lab-11' ? 1 : 2;
    expect(l.starTarget).toBeLessThanOrEqual(parent.starTarget - saving);
  }
});

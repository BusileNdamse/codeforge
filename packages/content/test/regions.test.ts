import { describe, expect, it } from 'vitest';
import { entries, fromSource, unrolledSize } from '@codeforge/blocks';
import { createWorld, applyAction } from '@codeforge/engine';
import { COMMANDS, prepare, simulate } from '@codeforge/runner';
import { programSize } from '@codeforge/lang';
import { regions, levelText, levelSchema, type LevelDefinition } from '../src';
import {
  openingLines,
  lessons,
  clues,
  reactions,
  prompts,
} from '../src/messages/bolt.en';
import console from 'node:console';

function document(source: string) {
  let id = 0;
  const read = fromSource(source, () => String(++id));
  if (!('doc' in read)) throw Error(read.unsupported);
  return read.doc;
}
function blocks(source: string) {
  return entries(document(source)).map(({ block, depth }) => ({
    command: block.type === 'command' ? block.name : block.type,
    token:
      depth +
      ':' +
      (block.type === 'command' || block.type === 'call'
        ? block.name
        : block.type === 'repeat'
          ? 'repeat ' + block.times
          : block.sensor),
  }));
}
function editDistance(a: string[], b: string[]) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (const [i, left] of a.entries()) {
    const next = [i + 1];
    for (const [j, right] of b.entries())
      next.push(
        Math.min(
          next[j]! + 1,
          row[j + 1]! + 1,
          row[j]! + Number(left !== right),
        ),
      );
    row = next;
  }
  return row[b.length]!;
}
function run(source: string, level: LevelDefinition) {
  const prepared = prepare(source, {
    unlockedCommands: level.commands,
    features: level.features,
  });
  if (!prepared.ok) throw Error(JSON.stringify(prepared.errors));
  return {
    size: programSize(prepared.program),
    outcome: simulate(prepared, level.world).outcome,
  };
}
const allRegions = Object.values(regions);
it('has unique level IDs across regions', () => {
  const ids = allRegions.flat().map((l) => l.id);
  expect(new Set(ids).size).toBe(ids.length);
});
for (const levels of allRegions)
  describe(levels[0]!.region, () => {
    it('has contiguous orders, one final boss, and at most one new command per stop', () => {
      const seen = new Set<string>(
        levels[0]!.region === 'loop-canyon'
          ? regions['awakening-lab'].flatMap((l) => l.commands)
          : [],
      );
      expect(levels.filter((l) => l.boss)).toEqual([levels.at(-1)]);
      for (const [i, l] of levels.entries()) {
        expect(l.order).toBe(i + 1);
        expect(l.region).toBe(levels[0]!.region);
        expect(
          l.commands.filter((c) => !seen.has(c)).length,
        ).toBeLessThanOrEqual(1);
        l.commands.forEach((c) => seen.add(c));
      }
      console.table(
        levels.map((l) => ({
          id: l.id,
          size: run(l.referenceSolution, l).size,
          unrolledSize: unrolledSize(document(l.referenceSolution)),
          starTarget: l.starTarget,
          blockLimit: l.blockLimit,
        })),
      );
    });
    it.each(levels)('$id meets the authoring rules', (level) => {
      expect(levelSchema.parse(level)).toEqual(level);
      const { size, outcome } = run(level.referenceSolution, level);
      expect(outcome.kind).toBe('success');
      expect(size).toBe(level.starTarget);
      expect(size).toBeLessThanOrEqual(level.blockLimit);
      const ref = blocks(level.referenceSolution);
      expect(ref.length).toBe(size);
      if (level.concepts.includes('loop.nested')) {
        const inner = entries(document(level.referenceSolution)).filter(
          ({ block, depth }) =>
            depth > 0 &&
            block.type === 'repeat' &&
            block.body.every((b) => b.type === 'command'),
        );
        expect(inner.length).toBeGreaterThan(0);
        const expanded = inner.reduce(
          (total, { block }) =>
            block.type === 'repeat'
              ? total - 1 + (block.times - 1) * block.body.length
              : total,
          size,
        );
        expect(expanded, level.id).toBeGreaterThan(level.blockLimit);
      }
      if (level.ui.mode === 'instant') {
        let state = createWorld(level.world);
        expect(level.ui.controls).toEqual([]);
        for (const block of ref) {
          const cmd = COMMANDS.find((c) => c.name === block.command);
          if (cmd?.kind !== 'action')
            throw Error('Instant levels require action taps');
          expect(state.status).toBe('running');
          state = applyAction(state, cmd.mapping).state;
        }
        expect(state.status).toBe('success');
        expect(state.actionsUsed).toBe(level.starTarget);
      }
      for (const b of ref)
        if (b.command !== 'repeat') expect(level.commands).toContain(b.command);
      if (level.region === 'awakening-lab') {
        expect(level.world.map.length).toBeLessThanOrEqual(7);
        expect(level.world.map[0]!.length).toBeLessThanOrEqual(7);
        expect(level.features).toEqual([]);
        expect(ref.map((b) => b.command)).not.toContain('repeat');
        expect(level.blockLimit).toBe(size + (level.boss ? 6 : 4));
      }
      if (level.region === 'loop-canyon') {
        expect(
          Math.max(level.world.map.length, level.world.map[0]!.length),
        ).toBeLessThanOrEqual(9);
        expect(ref.some((b) => b.command === 'repeat')).toBe(true);
        expect(level.concepts).toContain('loop.repeat');
        expect(level.concepts.includes('loop.nested')).toBe(
          entries(document(level.referenceSolution)).some(
            (e) => e.depth > 0 && e.block.type === 'repeat',
          ),
        );
        if (level.starterSource)
          expect(level.concepts).toEqual(
            expect.arrayContaining(['debug.find', 'debug.fix']),
          );
        for (const line of [
          ...level.story!.intro,
          ...level.story!.win,
          level.story!.failure,
        ])
          expect(line.split(/\s+/).length).toBeLessThanOrEqual(10);

        if (!level.starterSource)
          expect(level.blockLimit).toBeLessThan(
            unrolledSize(document(level.referenceSolution)),
          );
      }
      if (level.starterSource !== undefined) {
        const buggy = run(level.starterSource, level);
        expect(buggy.outcome.kind).not.toBe('success');
        expect(buggy.size).toBeLessThanOrEqual(level.blockLimit);
        expect(
          editDistance(
            blocks(level.starterSource).map((b) => b.token),
            ref.map((b) => b.token),
          ),
        ).toBe(1);
        const starter = blocks(level.starterSource),
          kind = level.bugKind;
        expect(kind).toBeDefined();
        expect(buggy.size).toBe(
          size + (kind === 'missing' ? -1 : kind === 'extra' ? 1 : 0),
        );
        if (kind === 'wrong' || kind === 'count' || kind === 'placement') {
          const edits = starter.flatMap((b, i) =>
            b.token !== ref[i]!.token ? [[b, ref[i]!] as const] : [],
          );
          expect(edits).toHaveLength(1);
          const [before, after] = edits[0]!;
          if (kind === 'wrong') {
            expect(before.command).not.toBe(after.command);
            expect(before.token.split(':')[0]).toBe(after.token.split(':')[0]);
          }
          if (kind === 'count') {
            expect(before.command).toBe('repeat');
            expect(after.command).toBe('repeat');
            expect(before.token.split(':')[0]).toBe(after.token.split(':')[0]);
          }
          if (kind === 'placement') {
            expect(before.command).toBe(after.command);
            expect(before.token.split(':')[0]).not.toBe(
              after.token.split(':')[0],
            );
          }
        }
        if (level.id === 'lab-09')
          expect(buggy.outcome).toMatchObject({ reason: 'nothing_to_pick_up' });
      }
      const [nudge, , example, partial] = level.hints;
      for (const key of [
        level.titleKey,
        level.missionKey,
        nudge.textKey,
        example.textKey,
      ]) {
        expect(levelText(level, key)).toBeTruthy();
        expect(levelText(level, key)).not.toMatch(
          /\b(inputs?|arguments?|expressions?|tokens?|operands?)\b/iu,
        );
      }
      expect(
        levelText(level, level.missionKey)!.split(/\s+/u).length,
      ).toBeLessThanOrEqual(15);
      const pairs = (sequence: string[]) =>
        sequence.slice(1).map((v, i) => sequence[i] + '|' + v);
      const referencePairs = new Set(pairs(ref.map((b) => b.token)));
      expect(
        pairs(blocks(example.source).map((b) => b.token)).filter((pair) =>
          referencePairs.has(pair),
        ),
      ).toEqual([]);
      expect(partial.lines).toBeLessThan(size);
    });
  });

it('provides short Bolt bubbles for every lesson, reaction and clue', () => {
  expect(lessons).toHaveLength(regions['awakening-lab'].length);
  expect(Object.keys(reactions).sort()).toEqual(Object.keys(clues).sort());
  const lines = [
    ...openingLines,
    ...lessons.flatMap((l) => [...l.intro, ...l.win]),
    ...Object.values(prompts).flat(),
    ...Object.values(reactions).flat(),
    ...Object.values(clues),
  ];
  for (const line of lines)
    expect(line.split(/\s+/u).length, line).toBeLessThanOrEqual(10);
});

it('teaches nesting in at least three late canyon missions', () => {
  expect(
    regions['loop-canyon']
      .slice(8)
      .filter((l) =>
        entries(document(l.referenceSolution)).some(
          (e) => e.depth > 0 && e.block.type === 'repeat',
        ),
      ).length,
  ).toBeGreaterThanOrEqual(3);
});

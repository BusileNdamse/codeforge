import { expect, it } from 'vitest';
import fc from 'fast-check';
import { parse, programSize } from '@codeforge/lang';
import {
  command,
  repeat,
  entries,
  validate,
  insertAt,
  move,
  remove,
  setTimes,
  duplicate,
  history,
  record,
  undo,
  redo,
  toSource,
  fromSource,
  sourceToBlock,
  type Block,
  type BlockDoc,
} from '../src';
const ids = () => {
  let n = 0;
  return () => String(++n);
};
const empty: BlockDoc = { blocks: [] };
const next = ids(),
  a = command('move', next),
  b = repeat(3, next, [command('wave', next)]),
  doc = { blocks: [a, b] };
const gap = (index: number, parent: string | null = null) => ({
  parent,
  index,
});
it('inserts at root and in repeats, enforcing identity, depth, unlocks and capacity', () => {
  expect(insertAt(empty, gap(0), a).doc.blocks).toEqual([a]);
  expect(insertAt(doc, gap(1, b.id), a).reason).toBe('id');
  const fresh = command('wave', next);
  expect(insertAt(doc, gap(1, b.id), fresh).doc.blocks).toEqual([
    a,
    { ...b, body: [...b.body, fresh] },
  ]);
  expect(insertAt(doc, gap(2), fresh, { maxBlocks: 3 })).toEqual({
    doc,
    reason: 'limit',
  });
  expect(
    insertAt(empty, gap(0), fresh, { unlockedCommands: ['move'] }).reason,
  ).toBe('locked');
  for (const path of [gap(-1), gap(3), gap(0.5), gap(0, a.id)])
    expect(insertAt(doc, path, fresh)).toEqual({ doc, reason: 'path' });
  const deep = repeat(2, next, [repeat(2, next, [repeat(2, next)])]);
  expect(insertAt(doc, gap(0, b.id), deep).reason).toBe('depth');
  expect(validate({ blocks: [{ ...a, id: '' }] })).toEqual([
    { id: '', reason: 'id' },
  ]);
  expect(validate({ blocks: [repeat(1, () => 'r')] })).toEqual([
    { id: 'r', reason: 'empty' },
  ]);
});
it('moves and removes subtrees atomically and duplicates every descendant with a fresh id', () => {
  expect(move(doc, b.id, gap(0)).doc.blocks).toEqual([b, a]);
  expect(move(doc, a.id, gap(2)).doc.blocks).toEqual([b, a]);
  expect(move(doc, a.id, gap(1)).doc).toBe(doc);
  expect(move(doc, b.id, gap(0, b.id))).toEqual({ doc, reason: 'path' });
  expect(move(doc, a.id, gap(0, b.id)).doc.blocks).toEqual([
    { ...b, body: [a, ...b.body] },
  ]);
  expect(remove(doc, b.id).doc.blocks).toEqual([a]);
  const copy = duplicate(doc, b.id, next).doc;
  expect(entries(copy).length).toBe(5);
  expect(validate(copy)).toEqual([]);
  expect(duplicate(doc, a.id, next, { maxBlocks: 3 }).reason).toBe('limit');
  expect(duplicate(doc, a.id, () => a.id).reason).toBe('id');
  for (const op of [
    remove(doc, 'bad'),
    move(doc, 'bad', gap(0)),
    duplicate(doc, 'bad', next),
    setTimes(doc, a.id, 2),
  ])
    expect(op).toEqual({ doc, reason: 'path' });
});
it('changes only repeat counts from one to twenty', () => {
  for (const n of [0, 21, 1.5, NaN])
    expect(setTimes(doc, b.id, n)).toEqual({ doc, reason: 'times' });
  expect(setTimes(doc, b.id, 3).doc).toBe(doc);
  for (const n of [1, 20])
    expect(setTimes(doc, b.id, n).doc.blocks[1]).toEqual({ ...b, times: n });
});
it('bounds undo to 100 edits and drops the redo branch on a new edit', () => {
  let h = history(empty);
  expect(undo(h)).toBe(h);
  expect(redo(h)).toBe(h);
  expect(record(h, empty)).toBe(h);
  for (let i = 0; i < 105; i++)
    h = record(h, { blocks: [command('wave', next)] });
  expect(h.past).toHaveLength(100);
  const back = undo(h);
  expect(redo(back)).toEqual(h);
  expect(record(back, doc).future).toEqual([]);
});
it('maps nested headers, commands and placeholder pass to their owners', () => {
  const n = ids(),
    d = {
      blocks: [
        repeat(2, n, [repeat(3, n, [repeat(4, n)])]),
        command('wave', n),
      ],
    };
  const { source, map } = toSource(d);
  expect(source).toBe(
    'for i in range(2):\n    for j in range(3):\n        for k in range(4):\n            pass\nwave()\n',
  );
  expect(entries(d).map((e) => map.byId.get(e.block.id))).toEqual([1, 2, 3, 5]);
  expect(
    Array.from({ length: 5 }, (_, i) =>
      sourceToBlock(map, {
        line: i + 1,
        column: 5,
        endLine: i + 1,
        endColumn: 9,
      }),
    ),
  ).toEqual(['3', '2', '1', '1', '4']);
  expect(fromSource(source, ids())).toEqual({ doc: d });
  expect(toSource(empty).source).toBe('');
});
it.each([
  'if True\n    move()',
  'zzz()',
  'while True:\n    move()',
  'pass',
  'for i in range(0):\n    pass',
  'for i in range(2,3):\n    pass',
  'for i in range(x):\n    pass',
  'for i in range(2):\n    for j in range(2):\n        for k in range(2):\n            for m in range(2):\n                pass',
])('explains unsupported source %s', (source) =>
  expect(fromSource(source, ids())).toHaveProperty('unsupported'),
);
type Shape = import('../src').ActionName | { times: number; body: Shape[] };
function shapes(depth: number): fc.Arbitrary<Shape> {
  const leaf = fc.constantFrom<'move' | 'wave'>('move', 'wave');
  return depth === 3
    ? leaf
    : fc.oneof(
        leaf,
        fc.record({
          times: fc.integer({ min: 1, max: 20 }),
          body: fc.array(shapes(depth + 1), { maxLength: 3 }),
        }),
      );
}
const docs = fc.array(shapes(0), { maxLength: 7 }).map((shape) => {
  const n = ids();
  function build(s: Shape): Block {
    return typeof s === 'string'
      ? command(s, n)
      : repeat(s.times, n, s.body.map(build));
  }
  return { blocks: shape.map(build) };
});
it('generated edits preserve identity, depth, limits and the original document', () => {
  fc.assert(
    fc.property(
      docs,
      fc.array(fc.nat(), { maxLength: 30 }),
      (original, choices) => {
        const snapshot = JSON.stringify(original);
        let d: BlockDoc = original;
        let i = 0;
        const n = () => 'new' + ++i;
        for (const choice of choices) {
          const list = entries(d),
            selection = list[choice % Math.max(list.length, 1)],
            id = selection?.block.id ?? 'missing';
          const target = gap(0, choice % 2 ? null : id);
          const maxBlocks = Math.max(12, entries(original).length);
          const edits = [
            () => insertAt(d, target, repeat(2, n), { maxBlocks }),
            () => duplicate(d, id, n, { maxBlocks }),
            () => move(d, id, target),
            () => remove(d, id),
            () => setTimes(d, id, choice % 24),
          ];
          d = edits[choice % edits.length]!().doc;
          expect(
            validate(d, { maxBlocks }).filter((p) => p.reason !== 'empty'),
          ).toEqual([]);
        }
        expect(JSON.stringify(original)).toBe(snapshot);
      },
    ),
    { numRuns: 200 },
  );
});
it('always produces parseable source', () =>
  fc.assert(
    fc.property(docs, (d) => {
      expect(parse(toSource(d).source).errors).toEqual([]);
    }),
    { numRuns: 200 },
  ));
it('round-trips documents including empty repeats, ignoring ids', () =>
  fc.assert(
    fc.property(docs, (d) => {
      const serial = ids();
      const restored = fromSource(
        toSource(d).source,
        () => 'import-' + serial(),
      );
      function structure(blocks: readonly Block[]): Shape[] {
        return blocks.map((b) => {
          if (b.type === 'command') return b.name;
          if (b.type !== 'repeat')
            throw Error('Unexpected condition in a repeat-only fixture');
          return { times: b.times, body: structure(b.body) };
        });
      }
      if ('unsupported' in restored) throw new Error(restored.unsupported);
      expect(structure(restored.doc.blocks)).toEqual(structure(d.blocks));
    }),
    { numRuns: 200 },
  ));
it('counts each runnable command and repeat once', () =>
  fc.assert(
    fc.property(
      docs.filter((d) => validate(d).length === 0),
      (d) => {
        expect(programSize(parse(toSource(d).source).program!)).toBe(
          entries(d).length,
        );
      },
    ),
    { numRuns: 200 },
  ));

it('round trips number slots and maps each use and repeat for every allowed argument', () => {
  fc.assert(
    fc.property(
      fc.array(fc.integer({ min: 1, max: 9 }), { minLength: 1, maxLength: 14 }),
      fc.constantFrom('steps', 'times', 'how_many', 'i'),
      (values, slot) => {
        const source =
          'def walk(' +
          slot +
          '):\n    for j in range(' +
          slot +
          '):\n        move()\n' +
          values.map((n) => 'walk(' + n + ')').join('\n');
        const parsed = fromSource(source, ids());
        if ('unsupported' in parsed) throw Error(parsed.unsupported);
        const generated = toSource(parsed.doc);
        const again = fromSource(generated.source, ids());
        expect(again).toEqual(parsed);
        for (const { block } of entries(parsed.doc))
          expect(
            generated.map.byLine.get(generated.map.byId.get(block.id)!),
          ).toBe(block.id);
        expect(
          parsed.doc.blocks.map((b) => b.type === 'call' && b.value),
        ).toEqual(values);
      },
    ),
  );
});

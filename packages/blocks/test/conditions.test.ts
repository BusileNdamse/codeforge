import fc from 'fast-check';
import { expect, it } from 'vitest';
import {
  blockCount,
  changeCondition,
  condition,
  entries,
  fromSource,
  toSource,
  duplicate,
  insertAt,
  command,
  elsePath,
  validate,
} from '../src';
it('round trips nested sensor blocks, their negations and both source-map arms', () => {
  const sensor = fc.constantFrom(
    'path_clear',
    'on_battery',
    'on_crate',
    'carrying_crate',
    'at_goal',
  );
  fc.assert(
    fc.property(
      sensor,
      sensor,
      fc.boolean(),
      fc.boolean(),
      fc.constantFrom('move', 'wave', 'turn_right'),
      (outer, inner, n, m, action) => {
        let id = 0;
        const next = () => String(++id);
        const source =
          'for i in range(2):\n    if ' +
          (n ? 'not ' : '') +
          outer +
          '():\n        while ' +
          (m ? 'not ' : '') +
          inner +
          '():\n            ' +
          action +
          '()\n    else:\n        wave()\n';
        const read = fromSource(source, next);
        if (!('doc' in read)) throw Error(read.unsupported);
        const emitted = toSource(read.doc);
        expect(emitted.source).toBe(source);
        expect(validate(read.doc)).toEqual([]);
        expect(blockCount(read.doc)).toBe(6);
        expect(emitted.map.byLine.get(5)).toBe(emitted.map.byLine.get(2));
        expect(
          entries(read.doc).map((e) => emitted.map.byId.get(e.block.id)),
        ).toEqual([1, 2, 3, 4, 6]);
      },
    ),
    { numRuns: 200 },
  );
});
it('edits and copies a sensor block without sharing either branch', () => {
  let id = 0;
  const next = () => String(++id);
  const b = condition('if', 'path_clear', next, true);
  let doc = insertAt({ blocks: [] }, { parent: null, index: 0 }, b).doc;
  doc = insertAt(doc, { parent: b.id, index: 0 }, command('wave', next)).doc;
  doc = insertAt(
    doc,
    { parent: elsePath(b.id), index: 0 },
    command('move', next),
  ).doc;
  doc = changeCondition(doc, b.id, { sensor: 'on_battery', negated: true }).doc;
  const copy = duplicate(doc, b.id, next).doc;
  expect(validate(copy)).toEqual([]);
  expect(blockCount(copy)).toBe(8);
  expect(toSource(copy).source).toBe(toSource(doc).source.repeat(2));
});

it('represents empty branches while editing and rejects unavailable sensors', () => {
  const b = condition('if', 'on_crate', () => 'eye', true),
    doc = { blocks: [b] };
  expect(validate(doc, { unlockedCommands: ['move'] })).toEqual([
    { id: 'eye', reason: 'empty' },
    { id: 'eye', reason: 'locked' },
  ]);
  expect(toSource(doc).source).toBe(
    'if on_crate():\n    pass\nelse:\n    pass\n',
  );
  const decoded = fromSource(toSource(doc).source, () => 'eye');
  expect(decoded).toEqual({ doc });
  expect(changeCondition(doc, 'missing', { negated: true }).reason).toBe(
    'path',
  );
  expect(
    changeCondition(
      doc,
      'eye',
      { sensor: 'at_goal' },
      { unlockedCommands: ['move'] },
    ).reason,
  ).toBe('locked');
  const one = condition('while', 'at_goal', () => 'w');
  expect(blockCount({ blocks: [one] })).toBe(1);
});
it.each([
  'if at_goal():\n    x = 1',
  'if at_goal():\n    wave()\nelse:\n    x = 1',
  'if at_goal():\n    pass\nelif on_crate():\n    pass',
  'if at_goal():\n    if at_goal():\n        if at_goal():\n            if at_goal():\n                wave()',
])('explains a condition that blocks cannot represent', (source) => {
  expect(fromSource(source, () => 'id')).toHaveProperty('unsupported');
});

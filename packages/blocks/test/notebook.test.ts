import { it, expect } from 'vitest';
import fc from 'fast-check';
import {
  addNumberSlot,
  setCallNumber,
  setRepeatSlot,
  insertAt,
  remove,
  call,
  command,
  unrolledSize,
  definitionDependsOn,
  fromSource,
  toSource,
  blockCount,
  entries,
  validate,
  nameIssue,
} from '../src';
function read(source: string) {
  let id = 0;
  return fromSource(source, () => String(++id));
}
it('maps each call, definition and body to its Python line across nested groups', () => {
  fc.assert(
    fc.property(
      fc.integer({ min: 1, max: 8 }),
      fc.array(fc.constantFrom('move', 'wave', 'turn_left'), {
        minLength: 1,
        maxLength: 5,
      }),
      fc.constantFrom('if path_clear():', 'while path_clear():'),
      (n, commands, branch) => {
        const source =
          [
            'def hop():',
            ...commands.map((c) => '    ' + c + '()'),
            'def dance():',
            '    hop()',
            'for i in range(' + n + '):',
            '    ' + branch,
            '        dance()',
            'hop()',
          ].join('\n') + '\n';
        const r = read(source);
        if (!('doc' in r)) throw Error(r.unsupported);
        const compiled = toSource(r.doc);
        expect(compiled.source).toBe(source);
        expect(validate(r.doc)).toEqual([]);
        expect(blockCount(r.doc)).toBe(commands.length + 5);
        for (const b of [
          ...entries(r.doc).map((e) => e.block),
          ...r.doc.definitions!,
        ])
          expect(compiled.map.byLine.get(compiled.map.byId.get(b.id)!)).toBe(
            b.id,
          );
      },
    ),
    { numRuns: 160 },
  );
});
it('rejects direct and indirect recursion, invalid names and Python or robot builtins', () => {
  for (const source of [
    'def hop():\n    hop()\nhop()',
    'def hop():\n    skip()\ndef skip():\n    hop()\nhop()',
  ])
    expect(read(source)).toEqual({
      unsupported: "A block can't use itself yet.",
    });
  for (const bad of [
    '2hop',
    'hop-step',
    '_hop',
    'move',
    'on_battery',
    'def',
    'print',
  ])
    expect(nameIssue(bad)).toBeTruthy();
  expect(nameIssue('hop_2')).toBeUndefined();
});

it('edits a definition in place and expands nested calls only when estimating runtime', () => {
  const r = read(
    'def hop():\n    move()\ndef dance():\n    hop()\n    hop()\nfor i in range(3):\n    dance()',
  );
  if (!('doc' in r)) throw Error(r.unsupported);
  const [hop, dance] = r.doc.definitions!;
  const edit = insertAt(
    r.doc,
    { parent: hop!.id, index: 1 },
    command('wave', () => 'new'),
  );
  expect(edit.reason).toBeUndefined();
  expect(unrolledSize(edit.doc)).toBe(12);
  expect(blockCount(edit.doc)).toBe(6);
  expect(remove(edit.doc, 'new').doc).toEqual(r.doc);
  expect(
    insertAt(
      r.doc,
      { parent: hop!.id, index: 0 },
      call('dance', () => 'cycle'),
    ).reason,
  ).toBe('recursion');
  expect(definitionDependsOn(r.doc, 'dance', 'nobody')).toBe(false);
  expect(
    insertAt(
      r.doc,
      { parent: dance!.id, index: 2 },
      call('missing', () => 'unknown'),
    ).reason,
  ).toBe('unknown');
  expect(
    validate({
      blocks: [],
      definitions: [
        { id: '', name: 'wave', body: [] },
        { id: '', name: 'wave', body: [] },
      ],
    }).map((p) => p.reason),
  ).toEqual(['taken', 'empty', 'id', 'taken', 'empty', 'id']);
  expect(unrolledSize({ blocks: [call('absent', () => 'x')] })).toBe(0);
  const loop = read('def i():\n    move()\nfor n in range(2):\n    i()');
  if (!('doc' in loop)) throw Error(loop.unsupported);
  expect(toSource(loop.doc).source).toContain('for i_ in range(2):');
  for (const source of [
    'def hop():\n    pass\nhop()',
    'def hop(x,y):\n    wave()',
    'wave()\ndef hop():\n    wave()',
  ])
    expect(read(source)).toHaveProperty(
      source.includes('pass') ? 'doc' : 'unsupported',
    );
});

it('adds a slot to existing calls, checks its scope and preserves the block count', () => {
  const result = read(
    'def walk():\n    for i in range(2):\n        move()\ndef turn_back():\n    walk()\nwalk()\nturn_back()',
  );
  if (!('doc' in result)) throw Error(result.unsupported);
  const original = result.doc,
    def = original.definitions![0]!,
    repeat = def.body[0]!;
  expect(addNumberSlot(original, def.id, 'move').reason).toBe('taken');
  expect(addNumberSlot(original, def.id, 'turn_back').reason).toBe('taken');
  const edit = addNumberSlot(original, def.id, 'steps');
  expect(edit.reason).toBeUndefined();
  expect(blockCount(edit.doc)).toBe(blockCount(original));
  const bound = setRepeatSlot(edit.doc, repeat.id, 'steps').doc;
  expect(toSource(bound).source.match(/walk\(1\)/g)).toHaveLength(2);
  const id = bound.blocks[0]!.id;
  for (const n of [0, 10, 2.5])
    expect(setCallNumber(bound, id, n).reason).toBe('number');
  const changed = setCallNumber(bound, id, 9).doc;
  expect(unrolledSize(changed)).toBe(10);
  expect(setRepeatSlot(changed, repeat.id, 'missing').reason).toBe('slot');
  expect(
    setRepeatSlot(changed, repeat.id, undefined).doc.definitions![0]!.body[0],
  ).toEqual(repeat);
  expect(
    read(
      'def walk(steps):\n    for steps in range(steps):\n        move()\nwalk(3)',
    ),
  ).toHaveProperty('unsupported');
});

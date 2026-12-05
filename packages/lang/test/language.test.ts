import { stdout } from 'node:process';
import { performance } from 'node:perf_hooks';
import { expect, it } from 'vitest';
import fc from 'fast-check';
import {
  check,
  createRun,
  format,
  parse,
  programSize,
  message,
  type Feature,
  type Program,
} from '../src';
import { lex } from '../src/lexer';
import { commands, drive, program, structure } from './support';

it('lexes exact one-based half-open columns and normalizes line endings', () => {
  const { lines, errors } = lex('# one\r\n   x += 12 # hello\rpass');
  expect(errors).toEqual([]);
  expect(
    lines.map((l) => [
      l.indent,
      l.tokens.map((t) => [t.text, t.span.column, t.span.endColumn]),
    ]),
  ).toEqual([
    [
      3,
      [
        ['x', 4, 5],
        ['+=', 6, 8],
        ['12', 9, 11],
      ],
    ],
    [0, [['pass', 1, 5]]],
  ]);
});
it('reports at most three syntax errors, with recovery on the following line', () => {
  for (const src of ['move\nmove\nmove\nmove', "'\n'\n'\n'"]) {
    const { errors } = parse(src);
    expect(errors.map((e) => e.span.line)).toEqual([1, 2, 3]);
  }
  expect(parse('if True:').errors[0]?.span.line).toBe(2);
});
it('prints canonical Python and counts every header', () => {
  const p = program(
    'def go(n):\n  if n:\n   pass\n  elif False:\n    return\n  else:\n    for i in range(1):\n      while False:\n        break',
  );
  expect(programSize(p)).toBe(9);
  expect(format(p)).toContain('    elif False:\n        return\n');
  expect(format(program('# empty'))).toBe('');
});
it.each<[Feature, string]>([
  ['for', 'for i in range(1):\n    pass'],
  ['while', 'while 1:\n    pass'],
  ['if', 'if 1:\n    pass'],
  ['def', 'def f():\n    pass'],
  ['variables', 'x = 1'],
  ['arithmetic', 'emit(-1 + 2)'],
  ['boolean', 'emit(not True)'],
])('enforces the %s unlock', (flag, source) => {
  const p = program(source);
  expect(
    check(p, { commands, features: new Set() }).some(
      (e) => e.code === 'locked',
    ),
  ).toBe(true);
  expect(check(p, { commands, features: new Set([flag]) })).toEqual([]);
});
it('validates host settings and returns stable terminal steps', () => {
  const p = program('pass');
  const bad = {
    code: 'bad_input',
    messageKey: 'bad_input',
    severity: 'error',
    params: {},
    span: { line: 1, column: 1, endLine: 1, endColumn: 1 },
  };
  expect(parse(undefined).errors).toEqual([bad]);
  expect(message(parse(undefined).errors[0]!)).toBe(
    'Give Bolt a ForgeScript program and valid settings.',
  );
  expect(
    check(p, { commands: { len: { kind: 'query', params: -1 } } }),
  ).toEqual([bad]);
  expect(check(p, { commands: null as unknown as typeof commands })).toEqual([
    bad,
  ]);
  const failed = createRun(p, { commands, maxSteps: -1 });
  expect(failed.next()).toEqual({ kind: 'error', error: bad });
  expect(failed.next()).toEqual({ kind: 'error', error: bad });
  const done = createRun(program(''), { commands });
  expect(done.next()).toEqual({ kind: 'done' });
  expect(done.next()).toEqual({ kind: 'done' });
});
it.each([
  'emit(',
  'emit(1 2)',
  'emit(1,',
  'x = (',
  'x = (1',
  'def x(a a):\n    pass',
  'x = 2 3',
  '1',
  'x =',
  'x = False + not True',
  'while True:\n  pass\n pass',
  'for i of range(3):\n    pass',
  'def f():\n    if True:\n        break',
  'while True:\n    def f():\n        continue',
])('rejects malformed or misplaced syntax: %s', (src) => {
  const p = parse(src);
  expect(
    p.program ? check(p.program, { commands }).length : p.errors.length,
  ).toBeGreaterThan(0);
});
it('does not read through unbound locals or call a function before its definition', () => {
  for (const src of [
    'f()\ndef f():\n    pass',
    'x = 2\ndef f():\n    x += 1\nf()',
  ]) {
    expect(drive(program(src)).last).toMatchObject({
      kind: 'error',
      error: { code: 'undefined_name' },
    });
  }
});
it('counts 10,000 highlighted statements in under 100 ms', () => {
  const run = createRun(program('while True:\n    pass'), {
    commands,
    maxSteps: 10000,
  });
  const start = performance.now();
  let count = 0;
  let step = run.next();
  while (step.kind === 'statement') {
    count++;
    step = run.next();
  }
  const elapsed = performance.now() - start;
  expect(count).toBe(10000);
  expect(step).toMatchObject({
    kind: 'error',
    error: { code: 'too_many_steps' },
  });
  stdout.write(`10,000 interpreter steps: ${elapsed.toFixed(2)} ms\n`);
  expect(elapsed).toBeLessThan(100);
});
const expr = fc
  .array(
    fc.tuple(
      fc.constantFrom('+', '-', '*', '%', '//', 'and', 'or', '!=', '<'),
      fc.integer({ min: -8, max: 8 }),
    ),
    { maxLength: 5 },
  )
  .map((ops) =>
    ops.reduce((acc, [op, n]) => '(' + acc + ' ' + op + ' ' + n + ')', '1'),
  );
it('round-trips generated programs with nested expressions and control flow', () => {
  fc.assert(
    fc.property(expr, fc.integer({ min: 0, max: 4 }), (e, n) => {
      const p = program(
        'for i in range(' +
          n +
          '):\n    if ' +
          e +
          ':\n        emit(' +
          e +
          ')\n    else:\n        pass',
      );
      expect(structure(program(format(p)))).toEqual(structure(p));
      drive(p);
    }),
  );
});
it('accepts arbitrary text and malformed API inputs without throwing', () => {
  fc.assert(
    fc.property(
      fc.oneof(
        fc.string(),
        fc.string({ unit: 'binary' }),
        fc.constantFrom('x = 01', '\0', 'emit(0)', '(', 'if False:\n pass'),
      ),
      (text) => {
        const result = parse(text);
        const p = result.program ?? ({ kind: 'invalid' } as unknown as Program);
        check(p, { commands });
        createRun(p, { commands }).next();
        format(p);
        programSize(p);
      },
    ),
  );
  for (const input of [
    null,
    {},
    42,
    { kind: 'program', body: [{ kind: 'invalid' }] },
  ]) {
    const p = input as Program;
    check(p, { commands });
    createRun(p, { commands }).next();
    format(p);
    programSize(p);
  }
});
it('bounds every generated unbroken while True loop', () => {
  fc.assert(
    fc.property(
      fc.integer({ min: 0, max: 150 }),
      fc.array(fc.constantFrom('pass', 'x = 1', 'move()'), {
        minLength: 1,
        maxLength: 5,
      }),
      (maxSteps, body) => {
        expect(
          drive(
            program('while True:\n' + body.map((s) => '    ' + s).join('\n')),
            { commands, maxSteps },
          ).last,
        ).toMatchObject({ kind: 'error', error: { code: 'too_many_steps' } });
      },
    ),
  );
});

it('rejects glued number-keyword tokens and excessive Python nesting', () => {
  expect(parse('emit(0or 2)').errors[0]?.code).toBe('syntax');
  expect(
    parse('('.repeat(201) + '1' + ')'.repeat(201)).errors[0]?.messageKey,
  ).toBe('nesting');
  const deep = Array.from(
    { length: 21 },
    (_, i) => ' '.repeat(i) + 'for j in range(1):',
  ).join('\n');
  expect(
    parse(deep + '\n' + ' '.repeat(21) + 'pass').errors[0]?.messageKey,
  ).toBe('nesting');
});
it('yields exact spans, waits for the host, and keeps independent runs separate', () => {
  const p = program('if path_clear():\n    move()');
  const yes = createRun(p, { commands }),
    no = createRun(p, { commands });
  const header = {
    kind: 'statement',
    span: { line: 1, column: 1, endLine: 1, endColumn: 17 },
  };
  expect(yes.next()).toEqual(header);
  expect(no.next()).toEqual(header);
  const ask = {
    kind: 'command',
    name: 'path_clear',
    args: [],
    span: { line: 1, column: 4, endLine: 1, endColumn: 16 },
  };
  expect(yes.next()).toEqual(ask);
  expect(no.next()).toEqual(ask);
  expect(no.next(false)).toEqual({ kind: 'done' });
  const span = { line: 2, column: 5, endLine: 2, endColumn: 11 };
  expect(yes.next(true)).toEqual({ kind: 'statement', span });
  expect(yes.next()).toEqual({ kind: 'command', span, name: 'move', args: [] });
  expect(yes.next()).toEqual({ kind: 'done' });
});

it.each([
  ['pass\nif True\n    move()', 2],
  ['while True\n    pass', 1],
  ['for i in range(2)\n    move()', 1],
  ['def spin()\n    pass', 1],
  ['if False:\n    pass\nelif True\n    move()', 3],
  ['if False:\n    pass\nelse\n    move()', 3],
] as const)('recovers the suite for %s', (source, line) => {
  expect(parse(source).errors.map((e) => [e.code, e.span.line])).toEqual([
    ['missing_colon', line],
  ]);
});

it('keeps an earlier header error ahead of a later unreadable line', () => {
  expect(parse('if True\n    pass\n@').errors[0]).toMatchObject({
    code: 'missing_colon',
    span: { line: 1 },
  });
});

it('reports upcoming iteration numbers for descending and nested ranges', () => {
  const run = createRun(
    program('for i in range(5, 0, -2):\n    for j in range(2):\n        pass'),
    { commands },
  );
  const counters = [];
  for (let step = run.next(); step.kind === 'statement'; step = run.next()) {
    if (step.loop)
      counters.push([step.span.line, step.loop.index, step.loop.total]);
  }
  expect(counters).toEqual(
    [1, 2, 3].flatMap((i) => [
      [1, i, 3],
      [2, 1, 2],
      [2, 2, 2],
    ]),
  );
});

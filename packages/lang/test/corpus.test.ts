import { expect, it } from 'vitest';
import {
  check,
  format,
  message,
  parse,
  type Feature,
  type LangError,
} from '../src';
import { commands, drive, examples, program, read, structure } from './support';
it.each(examples('corpus'))('executes and round-trips %s', (path) => {
  const p = program(read(path + '.py'));
  expect(check(p, { commands })).toEqual([]);
  const result = drive(p);
  expect(result.last).toEqual({ kind: 'done' });
  expect(result.trace).toStrictEqual(JSON.parse(read(path + '.json')));
  const again = program(format(p));
  expect(structure(again)).toEqual(structure(p));
});
interface Expected extends Pick<LangError, 'code' | 'span'> {
  stage: 'parse' | 'check' | 'run';
  message: string;
  features?: Feature[];
  maxSteps?: number;
  maxCallDepth?: number;
}
it.each(examples('corpus-invalid'))('diagnoses %s', (path) => {
  const expected = JSON.parse(read(path + '.json')) as Expected;
  const result = parse(read(path + '.py'));
  let error = result.errors[0];
  if (expected.stage !== 'parse') {
    expect(result.errors).toEqual([]);
    const p = result.program!;
    if (expected.stage === 'check')
      error = check(p, {
        commands,
        ...(expected.features && { features: new Set(expected.features) }),
      })[0];
    else {
      const last = drive(p, { commands, ...expected }, false).last;
      expect(last.kind).toBe('error');
      if (last.kind === 'error') error = last.error;
    }
  }
  expect(error).toMatchObject({
    code: expected.code,

    severity: 'error',
    span: expected.span,
  });
  expect(message(error!)).toBe(expected.message);
});

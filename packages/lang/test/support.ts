import { URL } from 'node:url';
import { readFileSync, readdirSync } from 'node:fs';
import {
  createRun,
  parse,
  type Commands,
  type Program,
  type RunOptions,
  type RunStep,
  type Value,
} from '../src';
export function read(path: string) {
  return readFileSync(new URL(path, import.meta.url), 'utf8');
}
export function examples(dir: string) {
  return readdirSync(new URL('./' + dir + '/', import.meta.url))
    .filter((n) => n.endsWith('.py'))
    .map((n) => './' + dir + '/' + n.slice(0, -3));
}
export const commands = JSON.parse(read('./host.json')) as Commands;
export function program(source: string): Program {
  const parsed = parse(source);
  if (!parsed.program) throw new Error(JSON.stringify(parsed.errors));
  return parsed.program;
}
export function drive(
  p: Program,
  options: RunOptions = { commands },
  answer = true,
) {
  const run = createRun(p, options);
  const trace: (Value | string)[][] = [];
  const steps: RunStep[] = [];
  let queries = 0,
    reply: boolean | undefined;
  for (;;) {
    const step = run.next(reply);
    steps.push(step);
    reply = undefined;
    if (step.kind === 'done' || step.kind === 'error')
      return { trace, steps, last: step };
    if (step.kind === 'command') {
      trace.push([step.name, ...step.args]);
      if (answer && commands[step.name]?.kind === 'query')
        reply = ++queries <= 2;
    }
  }
}
export function structure(p: Program): unknown {
  return JSON.parse(
    JSON.stringify(p, (key, v: unknown) => (key === 'span' ? undefined : v)),
  ) as unknown;
}

import {
  check,
  parse,
  programSize,
  type Feature,
  type LangError,
  type Program,
} from '@codeforge/lang';
import { allCommands, COMMANDS, MODULES } from './commands';
export interface PrepareOptions {
  readonly unlockedCommands: readonly string[];
  readonly features: readonly Feature[];
}
export interface Prepared {
  readonly ok: true;
  readonly program: Program;
  readonly size: number;
}
export type PrepareResult = Prepared | { ok: false; errors: LangError[] };
export function prepare(
  source: string,
  options: PrepareOptions,
): PrepareResult {
  const parsed = parse(source);
  if (!parsed.program) return { ok: false, errors: parsed.errors };
  const unlocked = new Set(options.unlockedCommands);
  const lockedCommands = new Map(
    COMMANDS.filter((c) => !unlocked.has(c.name)).map((c) => [
      c.name,
      MODULES[c.module],
    ]),
  );
  const errors = check(parsed.program, {
    commands: allCommands,
    features: new Set(options.features),
    lockedCommands,
  });
  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    program: parsed.program,
    size: programSize(parsed.program),
  };
}

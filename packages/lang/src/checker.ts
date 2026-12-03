import {
  type Commands,
  type CheckOptions,
  type Expr,
  type Feature,
  type Program,
  type Span,
  type Stmt,
} from './ast';
import { builtins } from './builtins';
import { keywords } from './lexer';
import { diagnostic, problem, type LangError } from './errors';

export function children(s: Stmt): Stmt[][] {
  if (s.kind === 'if') return s.arms.map((a) => a.body);
  if (s.kind === 'for' || s.kind === 'while' || s.kind === 'def')
    return [s.body];
  return [];
}
// Python decides which names are local before executing any statement in a function.
export function bindings(body: Stmt[]): Map<string, number | null> {
  const names = new Map<string, number | null>();
  function scan(list: Stmt[]) {
    for (const s of list) {
      if (s.kind === 'def') {
        names.set(s.name, s.params.length);
        continue;
      }
      if (s.kind === 'assign' || s.kind === 'for') names.set(s.name, null);
      children(s).forEach(scan);
    }
  }
  scan(body);
  return names;
}
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 0; i < a.length; i++) {
    const next = [i + 1];
    for (let j = 0; j < b.length; j++)
      next.push(
        Math.min(
          next[j]! + 1,
          row[j + 1]! + 1,
          row[j]! + Number(a[i] !== b[j]),
        ),
      );
    row = next;
  }
  return row[b.length]!;
}
export function commandMap(commands: Commands) {
  if (!commands || typeof commands !== 'object' || Array.isArray(commands))
    throw new TypeError();
  const table = new Map(Object.entries(commands));
  for (const [name, cmd] of table) {
    if (
      !/^[A-Za-z_][A-Za-z_0-9]*$/u.test(name) ||
      keywords.has(name) ||
      builtins.has(name) ||
      !['query', 'action'].includes(cmd.kind) ||
      !Number.isSafeInteger(cmd.params) ||
      cmd.params < 0
    )
      throw new TypeError();
  }
  return table;
}
export function check(program: Program, options: CheckOptions): LangError[] {
  try {
    if (program.kind !== 'program') return [problem('bad_input')];
    const commands = commandMap(options.commands);
    const errors: LangError[] = [];
    const scopes: Map<string, number | null>[] = [];
    const need = (f: Feature, span: Span) => {
      if (options.features && !options.features.has(f))
        errors.push(
          problem(
            'locked',
            span,
            {},
            f === 'for' || f === 'while' ? 'locked' : `locked_${f}`,
          ),
        );
    };
    const bind = (name: string, span: Span) => {
      if (builtins.has(name) || commands.has(name))
        errors.push(problem('reserved', span, { name }));
    };
    function expr(e: Expr, use: 'statement' | 'condition' | 'value' = 'value') {
      const { span } = e;
      if (e.kind === 'call') {
        const cmd = commands.get(e.name);
        const target = [...scopes]
          .reverse()
          .find((scope) => scope.has(e.name))
          ?.get(e.name);
        const count = cmd?.params ?? target;
        const moduleName = cmd && options.lockedCommands?.get(e.name);
        if (moduleName !== undefined)
          errors.push(
            problem('command_locked', span, {
              name: e.name,
              module: moduleName,
            }),
          );
        else if (count == null) {
          const lower = e.name.toLowerCase();
          if (lower !== e.name && commands.has(lower))
            errors.push(problem('capital', span, { name: lower }));
          else {
            const names = [
              ...commands.keys(),
              ...scopes.flatMap((m) =>
                [...m].filter(([, n]) => n !== null).map(([k]) => k),
              ),
            ];
            const best = names
              .map((name) => ({ name, score: distance(e.name, name) }))
              .sort((a, b) => a.score - b.score)[0];
            errors.push(
              best && best.score <= Math.max(2, Math.floor(e.name.length / 3))
                ? problem(
                    'unknown_command',
                    span,
                    { name: e.name, suggestion: best.name },
                    'unknown_hint',
                  )
                : problem('unknown_command', span, { name: e.name }),
            );
          }
        } else if (count !== e.args.length)
          errors.push(
            problem('arity', span, { name: e.name, count: String(count) }),
          );
        else if (cmd && (cmd.kind === 'query') === (use === 'statement'))
          errors.push(
            problem(
              'command_use',
              span,
              { name: e.name },
              use === 'statement'
                ? 'query_statement'
                : use === 'condition'
                  ? 'action_condition'
                  : 'command_use',
            ),
          );
        e.args.forEach((a) => expr(a));
      } else if (e.kind === 'name') need('variables', span);
      else if (e.kind === 'binary' || e.kind === 'unary') {
        need(
          ['+', '-', '*', '//', '%'].includes(e.op) ? 'arithmetic' : 'boolean',
          span,
        );
        if (e.kind === 'unary') expr(e.arg, use);
        else {
          expr(e.left, use);
          expr(e.right, use);
        }
      } else if (e.kind === 'bool') need('boolean', span);
      else if (e.kind !== 'int') throw new TypeError();
    }
    function block(list: Stmt[], loop: boolean, fn: boolean) {
      for (const s of list) {
        const { span } = s;
        switch (s.kind) {
          case 'def': {
            need('def', span);
            bind(s.name, span);
            const scope = bindings(s.body);
            for (const param of s.params) {
              bind(param, span);
              if (!scope.has(param)) scope.set(param, null);
            }
            scopes.push(scope);
            block(s.body, false, true);
            scopes.pop();
            break;
          }
          case 'for':
            need('for', span);
            bind(s.name, span);
            s.args.forEach((a) => expr(a));
            block(s.body, true, fn);
            break;
          case 'while':
            need('while', span);
            expr(s.test, 'condition');
            block(s.body, true, fn);
            break;
          case 'if':
            need('if', span);
            for (const a of s.arms) {
              if (a.test) expr(a.test, 'condition');
              block(a.body, loop, fn);
            }
            break;
          case 'assign':
            need('variables', span);
            bind(s.name, span);
            if (s.op !== '=') need('arithmetic', span);
            expr(s.value);
            break;
          case 'return':
            if (!fn)
              errors.push(
                problem(
                  'misplaced',
                  span,
                  {
                    word: 'return',
                  },
                  'misplaced_return',
                ),
              );
            if (s.value) expr(s.value);
            break;
          case 'break':
          case 'continue':
            if (!loop)
              errors.push(problem('misplaced', span, { word: s.kind }));
            break;
          case 'callStmt':
            expr(s.call, 'statement');
            break;
          case 'pass':
            break;
          default:
            throw new TypeError();
        }
      }
    }
    scopes.push(bindings(program.body));
    block(program.body, false, false);
    return errors;
  } catch (error) {
    return [diagnostic(error)];
  }
}

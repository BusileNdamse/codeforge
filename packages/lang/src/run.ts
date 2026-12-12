import {
  origin,
  type Expr,
  type Program,
  type RunOptions,
  type Span,
  type Stmt,
  type Value,
} from './ast';
import { bindings, check, commandMap } from './checker';
import { diagnostic, fail, Fault, problem, type LangError } from './errors';
export interface Iteration {
  readonly index: number;
  readonly total: number;
}
export type LoopStack = readonly (Iteration & { readonly span: Span })[];
export type RunStep =
  | { kind: 'statement'; span: Span; loop?: Iteration }
  | { kind: 'command'; name: string; args: Value[]; span: Span }
  | { kind: 'done' }
  | { kind: 'error'; error: LangError };
export interface CallSite {
  readonly number?: number;
  readonly inRepeat: boolean;
  readonly name: string;
  readonly span: Span;
  readonly visit: number;
}
interface Context {
  loops: LoopStack;
  whileDepth: number;
  calls: readonly CallSite[];
}
export interface Run {
  readonly calls: readonly CallSite[];
  readonly loops: LoopStack;
  readonly inWhile: boolean;
  next(hostValue?: boolean): RunStep;
}
type Steps<T> = Generator<RunStep, T, unknown>;
interface Closure {
  definition: Extract<Stmt, { kind: 'def' }>;
  env: Frame;
}
interface Frame {
  parent: Frame | null;
  names: Map<string, Value | Closure | undefined>;
}
type Flow =
  { kind: 'return'; value: Value } | { kind: 'break' | 'continue' } | undefined;
function frame(body: Stmt[], parent: Frame | null): Frame {
  return {
    parent,
    names: new Map([...bindings(body).keys()].map((k) => [k, undefined])),
  };
}
function lookup(env: Frame, name: string, span: Span): Value | Closure {
  for (let f: Frame | null = env; f; f = f.parent) {
    if (!f.names.has(name)) continue;
    const v = f.names.get(name);
    if (v !== undefined) return v;
    break;
  }
  return fail('undefined_name', span, { name });
}
function integer(v: Value, span: Span) {
  if (v === null) fail('value_type', span);
  return BigInt(Number(v));
}
function numeric(op: string, a: Value, b: Value, span: Span): Value {
  if (op === '==' || op === '!=') {
    const equal = a === null || b === null ? a === b : Number(a) === Number(b);
    return op === '==' ? equal : !equal;
  }
  const x = integer(a, span),
    y = integer(b, span);
  let result: bigint;
  switch (op) {
    case '<':
      return x < y;
    case '<=':
      return x <= y;
    case '>':
      return x > y;
    case '>=':
      return x >= y;
    case '+':
      result = x + y;
      break;
    case '-':
      result = x - y;
      break;
    case '*':
      result = x * y;
      break;
    default: {
      if (y === 0n) fail('zero_division', span);
      const rem = x % y;
      const floor = x / y - (rem !== 0n && x < 0n !== y < 0n ? 1n : 0n);
      result = op === '//' ? floor : x - floor * y;
      break;
    }
  }
  const n = Number(result);
  if (!Number.isSafeInteger(n)) fail('number_limit', span);
  return n;
}

function* execute(
  program: Program,
  opts: RunOptions,
  context: Context,
): Steps<void> {
  const commands = commandMap(opts.commands);
  const max = opts.maxSteps ?? 10000,
    limit = opts.maxCallDepth ?? 50;
  if (
    !Number.isSafeInteger(max) ||
    max < 0 ||
    !Number.isSafeInteger(limit) ||
    limit < 0
  )
    fail('bad_input', origin);
  let used = 0,
    depth = 0,
    visits = 0;
  function highlight(span: Span, loop?: Iteration): RunStep {
    if (++used > max) fail('too_many_steps', span);
    return { kind: 'statement', span, ...(loop && { loop }) };
  }
  function* expr(e: Expr, env: Frame): Steps<Value> {
    const { span } = e;
    switch (e.kind) {
      case 'int':
      case 'bool':
        return e.value;
      case 'name': {
        const v = lookup(env, e.name, span);
        if (typeof v === 'object' && v !== null) fail('value_type', span);
        return v;
      }
      case 'unary': {
        const v = yield* expr(e.arg, env);
        return e.op === 'not' ? !v : Number(-integer(v, span));
      }
      case 'binary': {
        const a = yield* expr(e.left, env);
        if (e.op === 'and') return a ? yield* expr(e.right, env) : a;
        if (e.op === 'or') return a ? a : yield* expr(e.right, env);
        return numeric(e.op, a, yield* expr(e.right, env), span);
      }
      case 'call': {
        const cmd = commands.get(e.name);
        const target = cmd ? null : lookup(env, e.name, span);
        const args: Value[] = [];
        for (const arg of e.args) args.push(yield* expr(arg, env));
        if (cmd) {
          const reply = yield { kind: 'command', name: e.name, args, span };
          if (cmd.kind === 'action') return null;
          if (typeof reply !== 'boolean') fail('query_reply', span);
          return reply;
        }
        if (!target || typeof target !== 'object') fail('value_type', span);
        const { definition } = target;
        if (args.length !== definition.params.length)
          fail('arity', span, {
            name: e.name,
            count: String(definition.params.length),
          });
        if (++depth > limit) fail('call_depth', span);
        const local = frame(definition.body, target.env);
        definition.params.forEach((p, i) => local.names.set(p, args[i]));
        const outer = context.calls;
        context.calls = [
          ...outer,
          {
            name: e.name,
            span,
            ...(typeof args[0] === 'number' && { number: args[0] }),
            visit: ++visits,
            inRepeat: context.loops.length > 0,
          },
        ];
        const flow = yield* block(definition.body, local);
        context.calls = outer;
        depth--;
        return flow?.kind === 'return' ? flow.value : null;
      }
    }
  }
  function* block(body: Stmt[], env: Frame): Steps<Flow> {
    for (const s of body) {
      if (s.kind !== 'for') yield highlight(s.span);
      switch (s.kind) {
        case 'break':
        case 'continue':
          return { kind: s.kind };
        case 'return':
          return {
            kind: 'return',
            value: s.value ? yield* expr(s.value, env) : null,
          };
        case 'pass':
          break;
        case 'callStmt':
          yield* expr(s.call, env);
          break;
        case 'def':
          env.names.set(s.name, { definition: s, env });
          break;
        case 'assign': {
          const old = s.op === '=' ? null : lookup(env, s.name, s.span);
          const v = yield* expr(s.value, env);
          if (typeof old === 'object' && old !== null)
            fail('value_type', s.span);
          env.names.set(
            s.name,
            s.op === '=' ? v : numeric(s.op[0]!, old, v, s.span),
          );
          break;
        }
        case 'if': {
          for (const [i, a] of s.arms.entries()) {
            if (i) yield highlight(a.span);
            if (!a.test || (yield* expr(a.test, env))) {
              const flow = yield* block(a.body, env);
              if (flow) return flow;
              break;
            }
          }
          break;
        }
        case 'while': {
          context.whileDepth++;
          while (yield* expr(s.test, env)) {
            const flow = yield* block(s.body, env);
            if (flow?.kind === 'return') {
              context.whileDepth--;
              return flow;
            }
            if (flow?.kind === 'break') break;
            yield highlight(s.span);
          }
          context.whileDepth--;
          break;
        }
        case 'for': {
          const args: Value[] = [];
          for (const arg of s.args) args.push(yield* expr(arg, env));
          const from = args.length === 1 ? 0n : integer(args[0]!, s.span);
          const to = integer(args.length === 1 ? args[0]! : args[1]!, s.span);
          const step = args.length === 3 ? integer(args[2]!, s.span) : 1n;
          if (step === 0n) fail('zero_step', s.span);
          const outer = context.loops;
          const total = Math.max(
            0,
            Math.ceil(Number(to - from) / Number(step)),
          );
          let index = 0;
          for (let n = from; step > 0n ? n < to : n > to; n += step) {
            const loop = { index: ++index, total };
            context.loops = [...outer, { ...loop, span: s.span }];
            yield highlight(s.span, loop);
            env.names.set(s.name, Number(n));
            const flow = yield* block(s.body, env);
            context.loops = outer;
            if (flow?.kind === 'return') return flow;
            if (flow?.kind === 'break') break;
            if (index === total) highlight(s.span);
          }
          if (!total) highlight(s.span);
          break;
        }
      }
    }
    return undefined;
  }
  yield* block(program.body, frame(program.body, null));
}
export function createRun(program: Program, options: RunOptions): Run {
  const context: Context = {
    loops: [],
    calls: [],
    whileDepth: 0,
  };
  let terminal: RunStep | undefined;
  function* start(): Steps<void> {
    const [error] = check(program, { commands: options.commands });
    if (error) throw new Fault(error);
    yield* execute(program, options, context);
  }
  const iter = start();
  return {
    get calls() {
      return context.calls;
    },
    get inWhile() {
      return context.whileDepth > 0;
    },
    get loops() {
      return context.loops;
    },
    next(hostValue) {
      if (terminal) return terminal;
      try {
        const step = iter.next(hostValue);
        if (!step.done) return step.value;
        terminal = { kind: 'done' };
      } catch (error) {
        terminal = {
          kind: 'error',
          error:
            error instanceof RangeError
              ? problem('call_depth')
              : diagnostic(error),
        };
      }
      return terminal;
    },
  };
}

import {
  check,
  format,
  message,
  parse,
  type Expr,
  type Span,
  type Stmt,
} from '@codeforge/lang';
import { COMMANDS, buildCommandTable } from '@codeforge/runner';
import {
  call,
  validate,
  type Definition,
  condition,
  elsePath,
  command,
  messages,
  repeat,
  type Block,
  type BlockDoc,
  type IdGenerator,
} from './model';
const actions = COMMANDS.filter((c) => c.kind === 'action');
const table = buildCommandTable(COMMANDS.map((c) => c.name));
export interface SourceMap {
  readonly byId: ReadonlyMap<string, number>;
  readonly byLine: ReadonlyMap<number, string>;
}
export function sourceToBlock(map: SourceMap, span: Span) {
  return map.byLine.get(span.line);
}
export function toSource(doc: BlockDoc): { source: string; map: SourceMap } {
  const byId = new Map<string, number>(),
    byLine = new Map<number, string>();
  const counters = ['i', 'j', 'k'].map((base) => {
    let name = base;
    while (doc.definitions?.some((d) => d.name === name || d.slot === name))
      name += '_';
    return name;
  });
  let line = 0;
  function location(id: string): Span {
    line++;
    byLine.set(line, id);
    return { line, column: 1, endLine: line, endColumn: 1 };
  }
  function emit(b: Block, depth: number): Stmt {
    const span = location(b.id);
    byId.set(b.id, span.line);
    if (b.type === 'command' || b.type === 'call')
      return {
        kind: 'callStmt',
        span,
        call: {
          kind: 'call',
          name: b.name,
          args:
            b.type === 'call' && b.value !== undefined
              ? [{ kind: 'int', value: b.value, span }]
              : [],
          span,
        },
      };
    const body: Stmt[] = b.body.length
      ? b.body.map((child) => emit(child, depth + 1))
      : [{ kind: 'pass', span: location(b.id) }];
    if (b.type !== 'repeat') {
      const call: Expr = { kind: 'call', name: b.sensor, args: [], span };
      const test: Expr = b.negated
        ? { kind: 'unary', op: 'not', arg: call, span }
        : call;
      if (b.type === 'while') return { kind: 'while', test, body, span };
      const arms: Extract<Stmt, { kind: 'if' }>['arms'] = [
        { test, body, span },
      ];
      if (b.otherwise) {
        const otherSpan = location(b.id);
        byId.set(elsePath(b.id), otherSpan.line);
        arms.push({
          test: null,
          span: otherSpan,
          body: b.otherwise.length
            ? b.otherwise.map((c) => emit(c, depth + 1))
            : [{ kind: 'pass', span: location(b.id) }],
        });
      }
      return { kind: 'if', arms, span };
    }
    return {
      kind: 'for',
      span,
      name: counters[depth]!,
      args: [
        b.slot
          ? { kind: 'name', name: b.slot, span }
          : { kind: 'int', value: b.times, span },
      ],
      body,
    };
  }
  const defs: Stmt[] = (doc.definitions ?? []).map((d) => {
    const span = location(d.id);
    byId.set(d.id, span.line);
    return {
      kind: 'def',
      name: d.name,
      params: d.slot ? [d.slot] : [],
      span,
      body: d.body.length
        ? d.body.map((b) => emit(b, 0))
        : [{ kind: 'pass', span: location(d.id) }],
    };
  });
  const body = [...defs, ...doc.blocks.map((b) => emit(b, 0))];
  const source = format({
    kind: 'program',
    body,
    span: { line: 1, column: 1, endLine: line || 1, endColumn: 1 },
  });
  return { source, map: { byId, byLine } };
}
export function fromSource(
  source: string,
  nextId: IdGenerator,
): { doc: BlockDoc } | { unsupported: string } {
  const result = parse(source);
  if (!result.program) return { unsupported: message(result.errors[0]!) };
  const [error] = check(result.program, { commands: table });
  if (error) return { unsupported: message(error) };
  const defs = result.program.body.filter((s) => s.kind === 'def');
  const names = new Set(defs.map((d) => d.name));
  function read(
    stmts: readonly Stmt[],
    depth: number,
    slot?: string,
  ): Block[] | string {
    const blocks: Block[] = [];
    for (const s of stmts) {
      if (s.kind === 'callStmt') {
        if (names.has(s.call.name)) {
          const [arg] = s.call.args;
          if (
            s.call.args.length > 1 ||
            (arg && (arg.kind !== 'int' || arg.value < 1 || arg.value > 9))
          )
            return messages.number;
          blocks.push(call(s.call.name, nextId, arg?.value));
          continue;
        }
        const action = actions.find((a) => a.name === s.call.name);
        if (action) {
          blocks.push(command(action.name, nextId));
          continue;
        }
      }
      if (s.kind === 'while' || s.kind === 'if') {
        if (depth >= 3) return messages.conditionDepth;
        const first = s.kind === 'if' ? s.arms[0] : s;
        const test = first?.test;
        const negated = test?.kind === 'unary' && test.op === 'not';
        const call = negated ? test.arg : test;
        const sensor = COMMANDS.filter((c) => c.kind === 'query').find(
          (c) =>
            call?.kind === 'call' && !call.args.length && c.name === call.name,
        );
        if (
          !first ||
          !sensor ||
          (s.kind === 'if' && (s.arms.length > 2 || s.arms[1]?.test))
        )
          return 'This line needs blocks from a later region.';
        const branch = (body: Stmt[]) =>
          body.length === 1 && body[0]?.kind === 'pass'
            ? []
            : read(body, depth + 1, slot);
        const body = branch(first.body);
        const otherwise =
          s.kind === 'if' && s.arms[1] ? branch(s.arms[1].body) : undefined;
        if (typeof body === 'string') return body;
        if (typeof otherwise === 'string') return otherwise;
        blocks.push({
          ...condition(s.kind, sensor.name, nextId),
          negated,
          body,
          ...(otherwise && { otherwise }),
        });
        continue;
      }
      if (s.kind === 'for') {
        if (slot && s.name === slot) return messages.slot;
        if (depth >= 3) return 'Blocks can nest repeats up to three times.';
        const n = s.args[0];
        if (
          s.args.length !== 1 ||
          !(
            (n?.kind === 'name' && n.name === slot) ||
            (n?.kind === 'int' && n.value >= 1 && n.value <= 20)
          )
        )
          return 'Use one repeat count from 1 to 20.';
        const body =
          s.body.length === 1 && s.body[0]?.kind === 'pass'
            ? []
            : read(s.body, depth + 1, slot);
        if (typeof body === 'string') return body;
        blocks.push({
          ...repeat(n.kind === 'int' ? n.value : 1, nextId, body),
          ...(n.kind === 'name' && { slot: n.name }),
        });
        continue;
      }
      return 'This line needs blocks from a later region.';
    }
    return blocks;
  }
  const definitions: Definition[] = [];
  let inPlan = false;
  for (const stmt of result.program.body) {
    if (stmt.kind !== 'def') {
      inPlan = true;
      continue;
    }
    if (inPlan || stmt.params.length > 1)
      return { unsupported: 'This line needs blocks from a later region.' };
    const id = nextId();
    const body =
      stmt.body.length === 1 && stmt.body[0]?.kind === 'pass'
        ? []
        : read(stmt.body, 0, stmt.params[0]);
    if (typeof body === 'string') return { unsupported: body };
    definitions.push({
      name: stmt.name,
      id,
      body,
      ...(stmt.params[0] && { slot: stmt.params[0] }),
    });
  }
  const blocks = read(
    result.program.body.filter((s) => s.kind !== 'def'),
    0,
  );
  if (typeof blocks === 'string') return { unsupported: blocks };
  const doc: BlockDoc = { blocks, ...(definitions.length && { definitions }) };
  const issue =
    definitions.length && validate(doc).find((p) => p.reason !== 'empty');
  if (issue) return { unsupported: messages[issue.reason] };
  return { doc };
}

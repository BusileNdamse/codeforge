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
  condition,
  elsePath,
  command,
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
  let line = 0;
  function location(id: string): Span {
    line++;
    byLine.set(line, id);
    return { line, column: 1, endLine: line, endColumn: 1 };
  }
  function emit(b: Block, depth: number): Stmt {
    const span = location(b.id);
    byId.set(b.id, span.line);
    if (b.type === 'command')
      return {
        kind: 'callStmt',
        span,
        call: { kind: 'call', name: b.name, args: [], span },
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
      name: ['i', 'j', 'k'][depth]!,
      args: [{ kind: 'int', value: b.times, span }],
      body,
    };
  }
  const body = doc.blocks.map((b) => emit(b, 0));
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
  function read(stmts: readonly Stmt[], depth: number): Block[] | string {
    const blocks: Block[] = [];
    for (const s of stmts) {
      if (s.kind === 'callStmt') {
        const action = actions.find((a) => a.name === s.call.name);
        if (action) {
          blocks.push(command(action.name, nextId));
          continue;
        }
      }
      if (s.kind === 'while' || s.kind === 'if') {
        if (depth >= 3) return 'Blocks can nest up to three times.';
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
            : read(body, depth + 1);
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
        if (depth >= 3) return 'Blocks can nest repeats up to three times.';
        const n = s.args[0];
        if (
          s.args.length !== 1 ||
          n?.kind !== 'int' ||
          n.value < 1 ||
          n.value > 20
        )
          return 'Use one repeat count from 1 to 20.';
        const body =
          s.body.length === 1 && s.body[0]?.kind === 'pass'
            ? []
            : read(s.body, depth + 1);
        if (typeof body === 'string') return body;
        blocks.push(repeat(n.value, nextId, body));
        continue;
      }
      return 'This line needs blocks from a later region.';
    }
    return blocks;
  }
  const blocks = read(result.program.body, 0);
  return typeof blocks === 'string'
    ? { unsupported: blocks }
    : { doc: { blocks } };
}

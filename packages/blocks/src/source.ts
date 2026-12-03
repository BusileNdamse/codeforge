import {
  check,
  format,
  message,
  parse,
  type Span,
  type Stmt,
} from '@codeforge/lang';
import { COMMANDS, buildCommandTable } from '@codeforge/runner';
import {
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

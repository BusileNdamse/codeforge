import {
  origin,
  through,
  type Arm,
  type BinaryOp,
  type Expr,
  type Program,
  type Span,
  type Stmt,
} from './ast';
import { diagnostic, fail, problem, type LangError } from './errors';
import { keywords, lex, type SourceLine } from './lexer';

const compare: BinaryOp[] = ['==', '!=', '<', '<=', '>', '>='];
class Cursor {
  private index = 0;
  constructor(readonly line: SourceLine) {}
  get token() {
    return this.line.tokens[this.index];
  }
  get text() {
    return this.token?.text;
  }
  get here(): Span {
    return (
      this.token?.span ?? {
        ...this.line.span,
        column: this.line.span.endColumn,
      }
    );
  }
  take() {
    const token = this.token;
    if (!token) fail('syntax', this.here, {}, 'end_of_line');
    this.index++;
    return token;
  }
  eat(text: string) {
    if (this.text !== text) return false;
    this.index++;
    return true;
  }
  expect(text: string) {
    if (this.eat(text)) return;
    if (!this.token) fail('syntax', this.here, {}, 'end_of_line');
    fail('syntax', this.here, { snippet: this.token.text });
  }
  end() {
    if (this.token) fail('syntax', this.here, { snippet: this.token.text });
  }
  name() {
    const pos = this.here;
    const id = this.take().text;
    if (!/^[a-zA-Z_]/u.test(id) || keywords.has(id))
      fail('syntax', pos, { snippet: id });
    return id;
  }
  arguments(): Expr[] {
    const open = this.here;
    this.expect('(');
    const args: Expr[] = [];
    if (this.eat(')')) return args;
    while (this.token) {
      args.push(this.expr());
      if (this.eat(')')) return args;
      if (!this.eat(',')) break;
      if (this.eat(')')) return args;
    }
    fail('unclosed', open);
  }
  private atom(): Expr {
    const start = this.here;
    if (this.eat('(')) {
      if (!this.token) fail('unclosed', start);
      const inner = this.expr();
      const close = this.here;
      if (!this.eat(')')) fail('unclosed', start);
      return { ...inner, span: through(start, close) };
    }
    if (this.text === 'True' || this.text === 'False')
      return { kind: 'bool', value: this.take().text === 'True', span: start };
    if (/^\d/u.test(this.text ?? '')) {
      const raw = this.take().text;
      if (/^0\d/u.test(raw) && /[1-9]/u.test(raw))
        fail('syntax', start, { snippet: raw });
      const value = Number(raw);
      if (!Number.isSafeInteger(value)) fail('number_limit', start);
      return { kind: 'int', value, span: start };
    }
    const name = this.name();
    if (this.text !== '(') return { kind: 'name', name, span: start };
    const args = this.arguments();
    return {
      kind: 'call',
      name,
      args,
      span: through(start, this.line.tokens[this.index - 1]!.span),
    };
  }
  private binary(next: () => Expr, ops: BinaryOp[], single = false): Expr {
    let left = next();
    for (;;) {
      const op = ops.find((candidate) => candidate === this.text);
      if (!op) break;
      this.take();
      const right = next();
      left = {
        kind: 'binary',
        op,
        left,
        right,
        span: through(left.span, right.span),
      };
      if (single && ops.some((candidate) => candidate === this.text))
        fail('comparison', this.here);
    }
    return left;
  }
  private neg(): Expr {
    const start = this.here;
    if (!this.eat('-')) return this.atom();
    const arg = this.neg();
    return { kind: 'unary', op: '-', arg, span: through(start, arg.span) };
  }
  private product(): Expr {
    return this.binary(() => this.neg(), ['*', '//', '%']);
  }
  private sum(): Expr {
    return this.binary(() => this.product(), ['+', '-']);
  }
  private not(): Expr {
    const start = this.here;
    if (!this.eat('not')) return this.binary(() => this.sum(), compare, true);
    const arg = this.not();
    return { kind: 'unary', op: 'not', arg, span: through(start, arg.span) };
  }
  expr(): Expr {
    return this.binary(() => this.binary(() => this.not(), ['and']), ['or']);
  }
}
export interface ParseResult {
  program?: Program;
  errors: LangError[];
}
class Parser {
  private index = 0;
  private depth = 0;
  readonly errors: LangError[] = [];
  constructor(private readonly lines: SourceLine[]) {}
  private get line() {
    return this.lines[this.index];
  }
  block(indent: number): Stmt[] {
    const body: Stmt[] = [];
    while (this.line && this.line.indent >= indent && this.errors.length < 3) {
      const line = this.line;
      this.index++;
      try {
        if (line.indent !== indent) fail('unexpected_indent', line.span);
        body.push(this.statement(line));
      } catch (error) {
        this.errors.push(diagnostic(error));
      }
    }
    return body;
  }
  private suite(c: Cursor): Stmt[] {
    if (!c.eat(':')) {
      if (c.token || !this.line || this.line.indent <= c.line.indent)
        fail('missing_colon', c.here);
      this.errors.push(problem('missing_colon', c.here));
    }
    c.end();
    if (!this.line || this.line.indent <= c.line.indent)
      fail(
        'missing_indent',
        this.line?.span ?? {
          line: c.line.span.line + 1,
          endLine: c.line.span.line + 1,
          column: 1,
          endColumn: 1,
        },
      );
    // CPython has a finite compile-time block stack.
    if (this.depth >= 20) fail('syntax', this.line.span, {}, 'nesting');
    this.depth++;
    try {
      return this.block(this.line.indent);
    } finally {
      this.depth--;
    }
  }
  private statement(line: SourceLine): Stmt {
    const c = new Cursor(line);
    const span = line.span;
    const head = c.text;
    if (c.eat('if')) {
      const test = c.expr();
      const arms: Arm[] = [{ test, span, body: this.suite(c) }];
      while (this.line?.indent === line.indent) {
        const branch = new Cursor(this.line);
        const branchSpan = this.line.span;
        if (branch.text !== 'elif' && branch.text !== 'else') break;
        this.index++;
        const condition = branch.take().text === 'elif' ? branch.expr() : null;
        arms.push({
          span: branchSpan,
          test: condition,
          body: this.suite(branch),
        });
        if (!condition) break;
      }
      return { kind: 'if', arms, span };
    }
    if (c.eat('while')) {
      const test = c.expr();
      return { kind: 'while', test, body: this.suite(c), span };
    }
    if (c.eat('for')) {
      const name = c.name();
      c.expect('in');
      if (!c.eat('range') || c.text !== '(') fail('range_only', c.here);
      const args = c.arguments();
      if (args.length < 1 || args.length > 3)
        fail('arity', span, {}, 'range_arity');
      return { kind: 'for', name, args, body: this.suite(c), span };
    }
    if (c.eat('def')) {
      const name = c.name();
      c.expect('(');
      const params: string[] = [];
      if (!c.eat(')')) {
        do {
          const p = c.here;
          const param = c.name();
          if (params.includes(param)) fail('reserved', p, { name: param });
          params.push(param);
        } while (c.eat(',') && c.text !== ')');
        c.expect(')');
      }
      return { kind: 'def', name, params, body: this.suite(c), span };
    }
    if (head === 'break' || head === 'continue' || head === 'pass') {
      c.take();
      c.end();
      return { kind: head, span };
    }
    if (c.eat('return')) {
      const value = c.token ? c.expr() : null;
      c.end();
      return { kind: 'return', value, span };
    }
    const op = line.tokens[1]?.text;
    if (op === '=' || op === '+=' || op === '-=') {
      const name = c.name();
      c.take();
      const value = c.expr();
      c.end();
      return { kind: 'assign', name, op, value, span };
    }
    if (head === 'repeat' && line.tokens[line.tokens.length - 1]?.text === ':')
      fail('repeat', span, { count: line.tokens[1]?.text ?? '3' });
    const expr = c.expr();
    c.end();
    if (expr.kind === 'name') fail('brackets', span, { name: expr.name });
    if (expr.kind !== 'call') fail('syntax', span, {}, 'call_statement');
    return { kind: 'callStmt', call: expr, span };
  }
}
export function parse(source: unknown): ParseResult {
  try {
    if (typeof source !== 'string') return { errors: [problem('bad_input')] };
    const { lines, errors } = lex(source);
    if (errors.length) {
      const firstLine = errors[0]!.span.line;
      const prefix = new Parser(
        lines.filter((line) => line.span.line < firstLine),
      );
      prefix.block(0);
      return {
        errors: [
          ...prefix.errors.filter((e) => e.span.line < firstLine),
          ...errors,
        ].slice(0, 3),
      };
    }
    const parser = new Parser(lines);
    const body = parser.block(0);
    if (parser.errors.length) return { errors: parser.errors.slice(0, 3) };
    const span = lines.length
      ? through(lines[0]!.span, lines[lines.length - 1]!.span)
      : origin;
    return { program: { kind: 'program', span, body }, errors: [] };
  } catch (error) {
    return { errors: [diagnostic(error)] };
  }
}

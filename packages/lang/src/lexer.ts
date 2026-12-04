import type { MessageKey } from './messages/en';
import { type Span } from './ast';
import { type LangError, problem } from './errors';
export interface Token {
  text: string;
  span: Span;
}
export interface SourceLine {
  indent: number;
  tokens: Token[];
  span: Span;
}
export const keywords = new Set(
  'False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(
    ' ',
  ),
);
const supported = new Set(
  'True False and break continue def elif else for if in not or pass return while'.split(
    ' ',
  ),
);
const forbidden = new Set(['print', 'input']);
export function lex(source: string) {
  const lines: SourceLine[] = [];
  const errors: LangError[] = [];
  const rows = source.split(/\r\n|\n|\r/u);
  for (const [i, row] of rows.entries()) {
    const line = i + 1;
    const span = (start: number, end: number): Span => ({
      line,
      column: start + 1,
      endLine: line,
      endColumn: end + 1,
    });
    const indent = /^[ \t]*/u.exec(row)![0];
    const tokens: Token[] = [];
    const reject = (
      at: number,
      end: number,
      thing: string,
      key: MessageKey = 'unsupported',
    ) => errors.push(problem('unsupported', span(at, end), { thing }, key));
    // A NUL is invalid even in a Python comment.
    const nul = row.indexOf('\0');
    if (nul >= 0) {
      reject(nul, nul + 1, 'This character');
    } else if (indent.includes('\t')) {
      const at = indent.indexOf('\t');
      errors.push(problem('tabs', span(at, at + 1)));
    } else {
      const scan =
        /[A-Za-z_][A-Za-z_0-9]*|[0-9]+|\/\/|==|!=|<=|>=|\+=|-=|[()+*,%:<>=-]/gy;
      let at = indent.length;
      let parentheses = 0;
      while (at < row.length) {
        const ch = row[at]!;
        if (ch === '#') break;
        if (ch === ' ' || ch === '\t') {
          at++;
          continue;
        }
        scan.lastIndex = at;
        const word = scan.exec(row)?.[0];
        if (
          !word ||
          (keywords.has(word) && !supported.has(word)) ||
          forbidden.has(word)
        ) {
          const punctuation: Record<string, MessageKey> = {
            "'": 'string_literal',
            '"': 'string_literal',
            '[': 'list_literal',
            '{': 'dict_literal',
          };
          const decimal =
            ch === '.' &&
            /[0-9]/u.test((row[at - 1] ?? '') + (row[at + 1] ?? ''));
          reject(
            at,
            at + (word?.length ?? 1),
            word ?? ch,
            word && forbidden.has(word)
              ? 'unsupported_command'
              : decimal
                ? 'float_literal'
                : punctuation[ch],
          );
          break;
        }
        if (
          /^[0-9]/u.test(word) &&
          /[a-zA-Z_]/u.test(row[at + word.length] ?? '')
        ) {
          errors.push(
            problem('syntax', span(at, at + word.length + 1), {
              snippet: row.slice(at, at + word.length + 1),
            }),
          );
          break;
        }
        if (word === '(' && ++parentheses > 200) {
          errors.push(problem('syntax', span(at, at + 1), {}, 'nesting'));
          break;
        }
        if (word === ')') parentheses--;
        tokens.push({ text: word, span: span(at, at + word.length) });
        at += word.length;
      }
      if (tokens.length)
        lines.push({
          indent: indent.length,
          tokens,
          span: span(
            indent.length,
            tokens[tokens.length - 1]!.span.endColumn - 1,
          ),
        });
    }
    if (errors.length === 3) break;
  }
  return { lines, errors };
}

import { type Expr, type Program, type Stmt } from './ast';
import { children } from './checker';
const precedence: Record<string, number> = {
  or: 1,
  and: 2,
  not: 3,
  '==': 4,
  '!=': 4,
  '<': 4,
  '<=': 4,
  '>': 4,
  '>=': 4,
  '+': 5,
  '-': 5,
  '*': 6,
  '//': 6,
  '%': 6,
};
function expression(e: Expr): string {
  return write(e, 0);
}
function write(e: Expr, minimum: number): string {
  switch (e.kind) {
    case 'bool':
      return e.value ? 'True' : 'False';
    case 'int':
      return String(e.value);
    case 'name':
      return e.name;
    case 'call':
      return e.name + '(' + e.args.map(expression).join(', ') + ')';
    case 'unary': {
      const priority = e.op === 'not' ? 3 : 7;
      const text = (e.op === 'not' ? 'not ' : '-') + write(e.arg, priority);
      return priority < minimum ? '(' + text + ')' : text;
    }
    case 'binary': {
      const priority = precedence[e.op]!;
      // Parenthesize both children of a comparison to avoid Python chains.
      const left = write(e.left, priority === 4 ? priority + 1 : priority);
      const text = left + ' ' + e.op + ' ' + write(e.right, priority + 1);
      return priority < minimum ? '(' + text + ')' : text;
    }
  }
}
export function format(program: Program): string {
  try {
    const lines: string[] = [];
    function block(body: Stmt[], depth: number) {
      const pad = '    '.repeat(depth);
      for (const s of body) {
        switch (s.kind) {
          case 'if':
            s.arms.forEach((a, i) => {
              lines.push(
                pad +
                  (a.test
                    ? (i ? 'elif ' : 'if ') + expression(a.test)
                    : 'else') +
                  ':',
              );
              block(a.body, depth + 1);
            });
            break;
          case 'while':
            lines.push(pad + 'while ' + expression(s.test) + ':');
            block(s.body, depth + 1);
            break;
          case 'for':
            lines.push(
              pad +
                'for ' +
                s.name +
                ' in range(' +
                s.args.map(expression).join(', ') +
                '):',
            );
            block(s.body, depth + 1);
            break;
          case 'def':
            lines.push(
              pad + 'def ' + s.name + '(' + s.params.join(', ') + '):',
            );
            block(s.body, depth + 1);
            break;
          case 'assign':
            lines.push(pad + s.name + ' ' + s.op + ' ' + expression(s.value));
            break;
          case 'return':
            lines.push(
              pad + 'return' + (s.value ? ' ' + expression(s.value) : ''),
            );
            break;
          case 'callStmt':
            lines.push(pad + expression(s.call));
            break;
          case 'pass':
          case 'break':
          case 'continue':
            lines.push(pad + s.kind);
            break;
        }
      }
    }
    block(program.body, 0);
    return lines.length ? lines.join('\n') + '\n' : '';
  } catch {
    return '';
  }
}
export function programSize(program: Program): number {
  try {
    function size(list: Stmt[]): number {
      return list.reduce(
        (n, s) =>
          n +
          (s.kind === 'if' ? s.arms.length : 1) +
          children(s).reduce((sum, b) => sum + size(b), 0),
        0,
      );
    }
    return size(program.body);
  } catch {
    return 0;
  }
}

export interface Span {
  line: number;
  column: number;
  endLine: number;
  endColumn: number;
}
export interface Located {
  span: Span;
}
export type Value = number | boolean | null;
export type BinaryOp =
  | '+'
  | '-'
  | '*'
  | '//'
  | '%'
  | '=='
  | '!='
  | '<'
  | '<='
  | '>'
  | '>='
  | 'and'
  | 'or';
export type Call = Located & { kind: 'call'; name: string; args: Expr[] };
export type Expr =
  | Call
  | (Located &
      (
        | { kind: 'int'; value: number }
        | { kind: 'bool'; value: boolean }
        | { kind: 'name'; name: string }
        | { kind: 'unary'; op: '-' | 'not'; arg: Expr }
        | { kind: 'binary'; op: BinaryOp; left: Expr; right: Expr }
      ));
export type Arm = Located & { test: Expr | null; body: Stmt[] };
export type Stmt = Located &
  (
    | { kind: 'callStmt'; call: Call }
    | { kind: 'assign'; name: string; op: '=' | '+=' | '-='; value: Expr }
    | { kind: 'for'; name: string; args: Expr[]; body: Stmt[] }
    | { kind: 'while'; test: Expr; body: Stmt[] }
    | { kind: 'if'; arms: Arm[] }
    | { kind: 'def'; name: string; params: string[]; body: Stmt[] }
    | { kind: 'return'; value: Expr | null }
    | { kind: 'pass' | 'break' | 'continue' }
  );
export interface Program extends Located {
  kind: 'program';
  body: Stmt[];
}
export type Feature =
  'for' | 'while' | 'if' | 'def' | 'variables' | 'arithmetic' | 'boolean';
export type Commands = Readonly<
  Record<string, { readonly kind: 'action' | 'query'; readonly params: number }>
>;
export interface CheckOptions {
  commands: Commands;
  features?: ReadonlySet<Feature>;
  lockedCommands?: ReadonlyMap<string, string>;
}
export interface RunOptions {
  commands: Commands;
  maxSteps?: number;
  maxCallDepth?: number;
}
export const origin: Span = Object.freeze({
  line: 1,
  column: 1,
  endLine: 1,
  endColumn: 1,
});
export function through(a: Span, b: Span): Span {
  return { ...a, endLine: b.endLine, endColumn: b.endColumn };
}

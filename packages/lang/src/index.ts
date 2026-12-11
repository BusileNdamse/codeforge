export const LANG_VERSION = '0.1.0';
// Diagnostics number source lines from one, including an empty final line.
export function countSourceLines(source: string): number {
  if (typeof source !== 'string') return 0;
  return source.split(/\r\n|\r|\n/u).length;
}

import { builtins } from './builtins';
import { keywords } from './lexer';
export const reservedNames = [...builtins, ...keywords];
export { parse, type ParseResult } from './parser';
export { check } from './checker';
export {
  createRun,
  type Run,
  type RunStep,
  type LoopStack,
  type CallSite,
} from './run';
export { format, programSize } from './format';
export { message, type LangError } from './errors';
export { en, type ErrorCode, type MessageKey } from './messages/en';
export type {
  Span,
  Located,
  Program,
  Stmt,
  Arm,
  Expr,
  BinaryOp,
  Call,
  Value,
  Commands,
  Feature,
  CheckOptions,
  RunOptions,
} from './ast';

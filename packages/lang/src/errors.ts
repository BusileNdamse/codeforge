import { origin, type Span } from './ast';
import { en, type ErrorCode, type MessageKey } from './messages/en';
export interface LangError {
  code: ErrorCode;
  messageKey: MessageKey;
  params: Record<string, string>;
  span: Span;
  severity: 'error';
}
export function problem(
  code: ErrorCode,
  span: Span = origin,
  params: Record<string, string> = {},
  messageKey: MessageKey = code,
): LangError {
  if (messageKey === 'arity') {
    if (params.count === '0') messageKey = 'arity_zero';
    if (params.count === '1') messageKey = 'arity_one';
  }
  return { code, messageKey, params, span, severity: 'error' };
}
export function message(error: LangError): string;
export function message(
  error: LangError,
  translate: (template: string, params: Record<string, string>) => string,
): string;
export function message(
  error: LangError,
  translate?: (template: string, params: Record<string, string>) => string,
): string {
  try {
    const template = en[error.messageKey].text;
    if (typeof translate === 'function')
      return translate(template, error.params);
    return template.replace(
      /\{(\w+)\}/gu,
      (_, key: string) => error.params[key] ?? (key === 'robot' ? 'Bolt' : ''),
    );
  } catch {
    return en.bad_input.text.replace('{robot}', 'Bolt');
  }
}
export class Fault extends Error {
  constructor(readonly detail: LangError) {
    super(message(detail));
  }
}
export function fail(
  code: ErrorCode,
  span: Span,
  params?: Record<string, string>,
  messageKey?: MessageKey,
): never {
  throw new Fault(problem(code, span, params, messageKey));
}
export function diagnostic(error: unknown): LangError {
  return error instanceof Fault ? error.detail : problem('bad_input');
}

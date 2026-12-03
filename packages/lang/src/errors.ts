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
  return { code, messageKey, params, span, severity: 'error' };
}
export function message(error: LangError): string {
  try {
    return en[error.messageKey].text.replace(
      /\{(\w+)\}/gu,
      (_, key: string) => error.params[key] ?? '',
    );
  } catch {
    return en.bad_input.text;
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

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
  // A quoted source word can itself be developer vocabulary.
  if (
    en[messageKey].audience === 'player' &&
    Object.values(params).some((word) =>
      /\b(inputs?|arguments?|expressions?|tokens?|operands?)\b/iu.test(word),
    )
  )
    messageKey = 'alternate_word';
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

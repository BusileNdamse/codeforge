import type { WorldDefinition } from '@codeforge/engine';
import { en as languageMessages, message, type Span } from '@codeforge/lang';
import { en, type MessageKey } from './messages/en';
import type { Outcome } from './timeline';
export interface Feedback {
  readonly messageKey: MessageKey;
  readonly params: Readonly<Record<string, string | number>>;
  readonly span?: Span;
}
export function explain(outcome: Outcome, world: WorldDefinition): Feedback[] {
  switch (outcome.kind) {
    case 'success':
      return [
        {
          messageKey: outcome.size === 1 ? 'success_one' : 'success',
          params: { n: outcome.size },
        },
      ];
    case 'world_failure':
      return [
        {
          messageKey: outcome.reason,
          params: { line: outcome.span.line },
          span: outcome.span,
        },
      ];
    case 'incomplete':
      return outcome.unmetGoals.map((goal) => ({
        messageKey:
          goal.type === 'wave' && goal.x !== undefined ? 'wave_at' : goal.type,
        params: {
          goalIndex: world.goals.findIndex(
            (g) =>
              g.type === goal.type &&
              ((goal.type !== 'wave' && goal.type !== 'reach') ||
                ((g.type === 'wave' || g.type === 'reach') &&
                  g.x === goal.x &&
                  g.y === goal.y)),
          ),
        },
      }));
    case 'runtime_error': {
      const { error } = outcome;
      const { span } = error;
      if (languageMessages[error.messageKey].audience === 'developer')
        return [
          { messageKey: 'runtime_help', params: { line: span.line }, span },
        ];
      return [
        {
          messageKey: 'runtime_error',
          params: { line: span.line, detail: message(error) },
          span,
        },
      ];
    }
  }
}
export function feedbackText(entry: Feedback): string;
export function feedbackText(
  entry: Feedback,
  mode: 'text' | 'blocks',
  translate?: (template: string, params: Feedback['params']) => string,
): string;
export function feedbackText(
  entry: Feedback,
  mode: 'text' | 'blocks' = 'text',
  translate?: (template: string, params: Feedback['params']) => string,
): string {
  const source = en[entry.messageKey].text;
  const template =
    mode === 'blocks' ? source.replace(/^Line \{line\}: /u, '') : source;
  if (typeof translate === 'function') return translate(template, entry.params);
  return template.replace(/\{(\w+)\}/gu, (_, key: string) =>
    String(entry.params[key] ?? (key === 'robot' ? 'Bolt' : '')),
  );
}

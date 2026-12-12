import { automationFactory } from '@codeforge/content/automation-factory';
import copy from '../i18n/english/Factory.json';
import { pythonKit } from '../grove/pythonKit';
export function factoryKit(
  sources: readonly string[] = automationFactory.map(
    (l) => l.referenceSolution,
  ),
) {
  return pythonKit(
    automationFactory,
    Object.fromEntries(
      automationFactory.map((l) => [l.id, l.variants ?? [l.world]]),
    ),
    sources,
    copy.title,
    copy.kitIntro,
    'bolt_factory.py',
  );
}

import { sensorGrove, unseenGrove } from '@codeforge/content/sensor-grove';
import copy from '../i18n/english/Grove.json';
import { pythonKit } from './pythonKit';
export function groveKit(
  sources: readonly string[] = sensorGrove.map((l) => l.referenceSolution),
) {
  return pythonKit(
    sensorGrove,
    Object.fromEntries(
      sensorGrove.map((l) => [
        l.id,
        l.boss ? [...l.variants!, unseenGrove] : l.variants!,
      ]),
    ),
    sources,
    copy.title,
    copy.kitIntro,
    'bolt_grove.py',
  );
}

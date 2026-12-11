import type { Sensor, ConditionBlock } from '@codeforge/blocks';
import copy from '../i18n/english/Grove.json';
import { message } from '../i18n/messages';
export const sensorIcons = {
  path_clear: 'path',
  on_battery: 'battery',
  on_crate: 'box',
  carrying_crate: 'carrying',
  at_goal: 'target',
} as const satisfies Record<Sensor, string>;
export function conditionLabel(b: ConditionBlock) {
  return [
    message(copy[b.type]),
    ...(b.negated ? [message(copy.not)] : []),
    message(copy[b.sensor]),
    ...(b.otherwise ? [message(copy.elseSuffix)] : []),
  ].join(' ');
}
export function conditionCode(b: ConditionBlock) {
  return b.type + ' ' + (b.negated ? 'not ' : '') + b.sensor + '():';
}

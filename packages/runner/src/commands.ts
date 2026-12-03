import {
  atGoalTile,
  carrying,
  onItem,
  pathClear,
  type Action,
  type WorldState,
} from '@codeforge/engine';
import type { Commands } from '@codeforge/lang';
import type { MessageKey } from './messages/en';

export const MODULES = { motor: 'Motor Core', eye: 'Eye Sensor' } as const;
export type ModuleId = keyof typeof MODULES;
const sensors = {
  pathClear,
  carrying,
  atGoalTile: (state: WorldState) => atGoalTile(state.definition, state),
  "onItem('battery')": (state: WorldState) => onItem(state, 'battery'),
  "onItem('crate')": (state: WorldState) => onItem(state, 'crate'),
};
type CommandSpec = { name: string; params: 0; messageKey: MessageKey } & (
  | { kind: 'action'; module: 'motor'; mapping: Action }
  | { kind: 'query'; module: 'eye'; mapping: keyof typeof sensors }
);
export const COMMANDS = [
  {
    name: 'move',
    kind: 'action',
    params: 0,
    module: 'motor',
    mapping: 'move_forward',
    messageKey: 'describe_move',
  },
  {
    name: 'turn_left',
    kind: 'action',
    params: 0,
    module: 'motor',
    mapping: 'turn_left',
    messageKey: 'describe_turn_left',
  },
  {
    name: 'turn_right',
    kind: 'action',
    params: 0,
    module: 'motor',
    mapping: 'turn_right',
    messageKey: 'describe_turn_right',
  },
  {
    name: 'pick_up',
    kind: 'action',
    params: 0,
    module: 'motor',
    mapping: 'pick_up',
    messageKey: 'describe_pick_up',
  },
  {
    name: 'drop',
    kind: 'action',
    params: 0,
    module: 'motor',
    mapping: 'drop',
    messageKey: 'describe_drop',
  },
  {
    name: 'wave',
    kind: 'action',
    params: 0,
    module: 'motor',
    mapping: 'wave',
    messageKey: 'describe_wave',
  },
  {
    name: 'path_clear',
    kind: 'query',
    params: 0,
    module: 'eye',
    mapping: 'pathClear',
    messageKey: 'describe_path_clear',
  },
  {
    name: 'on_battery',
    kind: 'query',
    params: 0,
    module: 'eye',
    mapping: "onItem('battery')",
    messageKey: 'describe_on_battery',
  },
  {
    name: 'on_crate',
    kind: 'query',
    params: 0,
    module: 'eye',
    mapping: "onItem('crate')",
    messageKey: 'describe_on_crate',
  },
  {
    name: 'carrying_crate',
    kind: 'query',
    params: 0,
    module: 'eye',
    mapping: 'carrying',
    messageKey: 'describe_carrying_crate',
  },
  {
    name: 'at_goal',
    kind: 'query',
    params: 0,
    module: 'eye',
    mapping: 'atGoalTile',
    messageKey: 'describe_at_goal',
  },
] as const satisfies readonly CommandSpec[];
export type Command = (typeof COMMANDS)[number];
export type CommandName = Command['name'];
export function buildCommandTable(
  unlockedCommands: readonly string[],
): Commands {
  const names = new Set(unlockedCommands);
  return Object.fromEntries(
    COMMANDS.filter((c) => names.has(c.name)).map((c) => [
      c.name,
      { kind: c.kind, params: c.params },
    ]),
  );
}
export const byName = new Map<string, Command>(
  COMMANDS.map((c) => [c.name, c]),
);
export const allCommands = buildCommandTable(COMMANDS.map((c) => c.name));
export function readQuery(
  command: Extract<Command, { kind: 'query' }>,
  state: WorldState,
) {
  return sensors[command.mapping](state);
}

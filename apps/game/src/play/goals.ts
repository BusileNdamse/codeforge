import grove from '../i18n/english/Grove.json';
import { checkGoals, type Goal, type WorldState } from '@codeforge/engine';
import copy from '../i18n/english/Goals.json';

export function goalCopy(goal: Goal) {
  switch (goal.type) {
    case 'reach':
      return {
        label: copy.reach,
        missing: copy.missingReach,
        worldReason: grove.missingReach,
        icon: 'target',
      } as const;
    case 'wave':
      return goal.x === undefined
        ? ({
            label: copy.wave,
            missing: copy.missingWave,
            worldReason: grove.missingWave,
            icon: 'wave',
          } as const)
        : ({
            label: copy.sign,
            missing: copy.missingSign,
            worldReason: grove.missingSign,
            icon: 'wave',
          } as const);
    case 'collect_all_batteries':
      return {
        label: copy.collect_all_batteries,
        missing: copy.missingBattery,
        worldReason: grove.missingBattery,
        icon: 'power',
      } as const;
    case 'deliver_all_crates':
      return {
        label: copy.deliver_all_crates,
        missing: copy.missingCrate,
        worldReason: grove.missingCrate,
        icon: 'drop',
      } as const;
  }
}

export function missingGoal(state: WorldState, numbered = false) {
  const unmet = checkGoals(state.definition, state).find(
    (result) => !result.met,
  );
  if (!unmet) return undefined;
  const copy = goalCopy(unmet.goal);
  return numbered ? copy.worldReason : copy.missing;
}

export function targetTiles(state: WorldState, goal: Goal) {
  switch (goal.type) {
    case 'reach':
      return [{ x: goal.x, y: goal.y }];
    case 'wave':
      return [{ x: goal.x ?? state.robot.x, y: goal.y ?? state.robot.y }];
    case 'collect_all_batteries':
      return state.items.filter((i) => i.kind === 'battery');
    case 'deliver_all_crates':
      return [
        ...state.items.filter((i) => i.kind === 'crate'),
        ...state.tiles.flatMap((row, y) =>
          [...row].flatMap((tile, x) => (tile === 'P' ? [{ x, y }] : [])),
        ),
      ];
  }
}

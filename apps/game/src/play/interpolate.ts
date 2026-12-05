import type { Facing, ItemKind, WorldState } from '@codeforge/engine';
export interface Pose {
  x: number;
  y: number;
  angle: number;
  scale: number;
  opacity: number;
}
export interface MovingItem {
  kind: ItemKind;
  x: number;
  y: number;
  scale: number;
}
const angle: Record<Facing, number> = { E: 0, S: 90, W: 180, N: 270 };
export function interpolate(
  from: WorldState,
  to: WorldState,
  fraction: number,
): { bolt: Pose; item: MovingItem | null } {
  const t = Math.max(0, Math.min(1, fraction));
  const start = angle[from.robot.facing],
    delta = ((angle[to.robot.facing] - start + 540) % 360) - 180;
  const fall =
    to.failure === 'fell_in_hole' ? (from.failure === to.failure ? 1 : t) : 0;
  const bolt = {
    x: from.robot.x + (to.robot.x - from.robot.x) * t,
    y: from.robot.y + (to.robot.y - from.robot.y) * t,
    angle: start + delta * t,
    scale: 1 - 0.55 * fall,
    opacity: 1,
  };
  let item: MovingItem | null = null;
  if (from.items !== to.items && t < 1) {
    const lifting = from.items.length > to.items.length;
    const changed = (lifting ? from : to).items.find(
      (i) => i.x === to.robot.x && i.y === to.robot.y,
    );
    if (changed) {
      const height = lifting ? t : 1 - t;
      item = {
        ...changed,
        y:
          changed.y +
          (changed.kind === 'battery'
            ? height * 0.18 - Math.sin(Math.PI * height) * 0.45
            : -height * 0.54),
        scale: 1 - height * (changed.kind === 'battery' ? 0.85 : 0.38),
      };
    }
  }
  return { bolt, item };
}

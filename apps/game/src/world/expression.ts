import type { Mood } from '@codeforge/content';
// Antenna lean, hand height and eye opening share a silhouette at both scales.
export const expression: Record<Mood, readonly [number, number, number]> = {
  sleepy: [-0.13, 0.18, 0.018],
  idle: [0.02, 0.08, 0.065],
  happy: [0.08, -0.06, 0.045],
  curious: [0.15, -0.12, 0.08],
  surprised: [0, -0.21, 0.092],
  dizzy: [-0.16, -0.04, 0.058],
  proud: [0, 0.025, 0.047],
  worried: [-0.08, -0.1, 0.065],
};
export function blinkDelay(seed: number) {
  return 3000 + ((Math.imul(seed + 1, 2654435761) >>> 0) % 3001);
}

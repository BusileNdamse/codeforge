export const gestures = ['spin', 'giggle', 'bounce', 'wave'] as const;
export type Gesture = (typeof gestures)[number];
export function sampleGesture(gesture: Gesture, time: number) {
  const t = Math.min(1, Math.max(0, time / 880)),
    beat = Math.sin(t * Math.PI);
  return {
    tilt:
      gesture === 'spin'
        ? t * Math.PI * 2
        : gesture === 'giggle'
          ? Math.sin(t * Math.PI * 8) * beat * 0.14
          : 0,
    stretch:
      1 +
      (gesture === 'bounce' ? Math.abs(Math.sin(t * Math.PI * 2)) * 0.13 : 0),
    waving: gesture === 'wave' && t < 1,
  };
}
export function newReaction() {
  return gestures[Math.floor(Math.random() * gestures.length)]!;
}

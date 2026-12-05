export const bugInstructions = {
  sensor: 'Glitch chose the wrong eye check. Tap the block to change it!',
  negation: 'Glitch mixed up yes and no. Check the not switch!',
  branches: 'Glitch mixed up the two paths. Swap the branches!',
  whileStop: 'Glitch set the wrong stopping rule. Change the eye check!',
  wrong: 'Glitch swapped one of my blocks. Tap it to change it!',
  missing: 'Glitch took one of my blocks away. Can you put it back?',
  extra: 'Glitch sneaked an extra block in. Can you find it?',
  count: 'Glitch changed a number. Check how many times I repeat!',
  placement:
    'Glitch moved a block into the wrong place. Inside or outside the loop?',
} as const;
export type BugKind = keyof typeof bugInstructions;
export function watchingBug(
  starter: string | undefined,
  source: string | undefined,
) {
  if (!starter || source === undefined) return false;
  const normalize = (plan: string) =>
    plan.trimEnd().replace(/for \w+ in range/g, 'for _ in range');
  return normalize(starter) === normalize(source);
}

export const bugInstructions = {
  sensor: 'Change the eye check.',
  negation: 'Switch yes and no.',
  branches: 'Swap the two paths.',
  whileStop: 'Change when I stop.',
  wrong: 'Tap the wrong block. Swap it!',
  missing: 'Add the missing block.',
  extra: 'Remove the extra block.',
  count: 'Change the repeat number.',
  placement: 'Move the block outside.',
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

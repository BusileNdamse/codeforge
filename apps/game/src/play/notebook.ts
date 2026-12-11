import {
  simulate,
  type Timeline,
  type Frame,
  type Prepared,
} from '@codeforge/runner';
import type { LevelDefinition } from '@codeforge/content';
export function notebookVisits(frames: readonly Frame[]) {
  const visits = new Map<
    number,
    {
      name: string;
      state: Frame['state'];
      commands: string[];
      loop: boolean;
      first: number;
      last: number;
    }
  >();
  for (const frame of frames) {
    if (frame.kind === 'end') continue;
    for (const site of frame.calls ?? []) {
      const visit = visits.get(site.visit) ?? {
        name: site.name,
        state: frame.state,
        commands: [],
        loop: site.inRepeat,
        first: frame.index,
        last: frame.index,
      };
      if (frame.kind === 'action') visit.commands.push(frame.command);
      visit.last = frame.index;
      visits.set(site.visit, visit);
    }
  }
  return [...visits.values()];
}
export function simulateNotebook(
  p: Prepared,
  level: LevelDefinition,
): Timeline {
  const defs = p.program.body.filter((s) => s.kind === 'def');
  const run = simulate({ ...p, size: p.size - defs.length }, level.world, {
    runToEnd: true,
  });
  const lesson = level.notebook;
  if (!lesson || run.outcome.kind !== 'success') return run;
  const visits = notebookVisits(run.frames);
  // A child may wrap their helper in another named block. Assess each name at
  // its actual call sites, even when they are inside another definition.
  const fits = [...new Set(visits.map((v) => v.name))].some((name) => {
    const uses = visits.filter((v) => v.name === name);
    if (uses.length !== lesson.uses) return false;
    if (level.order === 1)
      return (
        name === 'dance' && uses[0]!.commands.join() === lesson.chunk.join()
      );
    if (!uses.every((v) => v.commands.includes('pick_up'))) return false;
    if (lesson.insideRepeat && !uses.every((v) => v.loop)) return false;
    return (
      !lesson.separated ||
      uses
        .slice(1)
        .every((v, i) =>
          run.frames
            .slice(uses[i]!.last + 1, v.first)
            .some(
              (f) =>
                f.kind === 'action' && !f.calls?.some((c) => c.name === name),
            ),
        )
    );
  });
  return fits
    ? run
    : {
        ...run,
        outcome: {
          kind: 'incomplete',
          unmetGoals: [],
          actionsUsed: run.outcome.actionsUsed,
        },
      };
}

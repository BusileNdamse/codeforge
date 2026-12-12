import {
  simulate,
  simulateVariants,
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
      number: number | undefined;
      queries: string[];
      lines: Set<number>;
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
        number: site.number,
        queries: [] as string[],
        lines: new Set<number>(),
        state: frame.state,
        commands: [],
        loop: site.inRepeat,
        first: frame.index,
        last: frame.index,
      };
      visit.lines.add(frame.span.line);
      if (frame.kind === 'query') visit.queries.push(frame.command);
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
  const prepared = { ...p, size: p.size - defs.length };
  const evaluate = (run: Timeline): Timeline => {
    const lesson = level.notebook;
    if (!lesson || run.outcome.kind !== 'success') return run;
    const visits = notebookVisits(run.frames);
    // A child may wrap their helper in another named block. Assess each name at
    // its actual call sites, even when they are inside another definition.
    const names = [...new Set(visits.map((v) => v.name))];
    const usesFor = (name: string) => visits.filter((v) => v.name === name);
    const decision = names.find((name) => {
      const def = defs.find((d) => d.name === name);
      const type = level.order === 9 ? 'while' : 'if';
      return def?.body.some(
        (s) =>
          s.kind === type &&
          usesFor(name).every(
            (v) => v.lines.has(s.span.line) && v.queries.length,
          ),
      );
    });
    const fits = names.some((name) => {
      const uses = visits.filter((v) => v.name === name);
      if (level.order === 5 || level.order === 8) {
        // Two independently named routines must both contribute actions to the job.
        const other = visits.filter(
          (v) => v.name !== name && v.commands.length > 0,
        );
        if (level.order === 8)
          return uses.some(
            (load) =>
              load.commands.includes(lesson.chunk[lesson.chunk.length - 1]!) &&
              other.some(
                (unload) =>
                  unload.first > load.last &&
                  unload.commands.includes(
                    lesson.secondChunk?.slice(-1)[0] ?? 'drop',
                  ),
              ),
          );
        return uses.some(
          (v) =>
            v.commands.length > 0 &&
            other.some(
              (o) =>
                o.commands.join() !== v.commands.join() &&
                (o.last < v.first || v.last < o.first),
            ),
        );
      }
      if (uses.length !== lesson.uses) return false;
      if (lesson.exactChunk)
        return uses[0]!.commands.join() === lesson.chunk.join();
      if (lesson.numbers) {
        const def = defs.find((d) => d.name === name);
        const repeat = def?.body.find(
          (s) =>
            s.kind === 'for' &&
            s.args[0]?.kind === 'name' &&
            s.args[0].name === def.params[0],
        );
        return (
          !!repeat &&
          uses.every(
            (v, i) =>
              v.lines.has(repeat.span.line) &&
              v.number === lesson.numbers?.[i] &&
              run.frames
                .slice(v.first, v.last + 1)
                .filter(
                  (f) =>
                    f.kind === 'action' &&
                    f.command === 'move' &&
                    f.loops.some((loop) => loop.span.line === repeat.span.line),
                ).length === v.number,
          ) &&
          (!level.conditionBlocks?.includes('if') ||
            (!!decision &&
              decision !== name &&
              (lesson.insideRepeat
                ? uses.some((v) => v.loop) &&
                  usesFor(decision).some((v) => v.loop)
                : usesFor(decision).some(
                    (v) => v.first > uses[uses.length - 1]!.last,
                  ))))
        );
      }
      if (level.order === 7 || level.order === 9)
        return (
          decision === name &&
          new Set(uses.map((v) => v.state.robot.x + ',' + v.state.robot.y))
            .size === uses.length
        );
      if (
        level.order === 6 &&
        new Set(uses.map((v) => v.state.robot.x + ',' + v.state.robot.y))
          .size !== uses.length
      )
        return false;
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
  };
  return level.variants
    ? simulateVariants(prepared, level.variants, { runToEnd: true }, evaluate)
    : evaluate(simulate(prepared, level.world, { runToEnd: true }));
}

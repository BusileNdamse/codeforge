import { automationFactory } from '@codeforge/content/automation-factory';
import { simulateNotebook } from '../../src/play/notebook';
import { awakeningLab } from '@codeforge/content';
import { loopCanyon } from '@codeforge/content/loop-canyon';
import { sensorGrove } from '@codeforge/content/sensor-grove';
import { prepare, simulate, simulateVariants } from '@codeforge/runner';
import { classify, type MistakeKind } from '../../src/play/mistake';

import { recordings } from './mistake-plans';
export { recordings };
export function recordMistake(kind: MistakeKind) {
  const { id, source } = recordings[kind];
  const level = [
    ...awakeningLab,
    ...loopCanyon,
    ...sensorGrove,
    ...automationFactory,
  ].find((l) => l.id === id)!;
  function compile(text: string) {
    const p = prepare(text, {
      features: level.features,
      unlockedCommands: level.commands,
    });
    if (!p.ok) throw Error(JSON.stringify(p.errors));
    return p;
  }
  const run = level.notebook
    ? simulateNotebook(compile(source), level)
    : level.variants
      ? simulateVariants(compile(source), level.variants)
      : simulate(compile(source), level.world);
  const world = run.frames[run.frames.length - 1]!.state.definition;
  const ref = simulate(compile(level.referenceSolution), world, {
    runToEnd: !!level.variants,
  });
  return { picture: classify(run, ref, source), run, ref, level, source };
}

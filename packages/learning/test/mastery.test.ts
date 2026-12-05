import { expect, it } from 'vitest';
import {
  initialMastery,
  masteryOf,
  observe,
  parameters,
  isMastered,
  observation,
  skillsFromMastery,
  initialReviews,
  scheduleFirst,
  startReview,
  finishReview,
  pickPuzzle,
  dueConcepts,
} from '../src';
it('updates exact Bayesian posteriors and isolates tags', () => {
  const m = initialMastery();
  const good = observe(m, 'seq', true);
  expect(masteryOf(good, 'seq')).toBeCloseTo(0.6, 12);
  expect(masteryOf(observe(m, 'seq', false), 'seq')).toBeCloseTo(
    0.17575757575757575,
    12,
  );
  expect(good.turn).toEqual(m.turn);
  expect(skillsFromMastery(good).map((s) => s.value)).toEqual([
    expect.closeTo(0.4),
    0.2,
    0.2,
    expect.closeTo(0.2),
    null,
  ]);
  expect(isMastered(observe(good, 'seq', true), 'seq')).toBe(true);
});
it('bounds both updates over 10001 priors including the endpoints', () => {
  const m = initialMastery();
  for (let i = 0; i <= 10000; i++) {
    const p = i / 10000;
    m.turn = { probability: p, observations: i };
    const up = observe(m, 'turn', true).turn,
      down = observe(m, 'turn', false).turn;
    expect(up.probability).toBeGreaterThanOrEqual(p);
    expect(up.probability).toBeLessThanOrEqual(1);
    expect(down.probability).toBeLessThanOrEqual(p);
    expect(down.probability).toBeGreaterThanOrEqual(0);
    expect(up.observations).toBe(i + 1);
  }
});
it('classifies a settled attempt only', () => {
  expect([0, 1, 2, 3].map((n) => observation(false, n, 0))).toEqual([
    null,
    null,
    false,
    false,
  ]);
  expect([0, 1, 2].map((n) => observation(true, n, 1))).toEqual([
    true,
    true,
    false,
  ]);
  expect(observation(true, 0, 2)).toBe(false);
});
it('schedules by local calendar date and rotates puzzles across a daily allowance', () => {
  let day = 29;
  const clock = () => new Date(2026, 2, day, 23, 30);
  let r = initialReviews();
  for (const c of ['turn', 'seq', 'avoid'] as const)
    r = scheduleFirst(r, c, clock);
  expect(r.schedule.turn?.due).toBe('2026-03-31');
  day += 2;
  for (const c of ['turn', 'seq'] as const) {
    r = startReview(r, c, c, c, clock);
    const finished = finishReview(r, c, c === 'turn', clock);
    r = finished.reviews;
    expect(finished.credits).toBe(c === 'turn' ? 5 : 0);
  }
  expect(dueConcepts(r, clock)).toEqual([]);
  expect(r.schedule.turn?.due).toBe('2026-04-07');
  expect(r.schedule.seq?.due).toBe('2026-04-02');
  expect(pickPuzzle(r, 'turn', ['turn', 'second'])).toBe('second');
  expect(finishReview(r, 'turn', true, clock).credits).toBe(0);
});

it('overrides a single concept without changing the remaining parameters', () => {
  const table = {
    defaults: parameters.defaults,
    concepts: { turn: { pInit: 0.4, pLearn: 0 } },
  };
  const m = initialMastery(table);
  expect(m.turn.probability).toBe(0.4);
  expect(m.seq.probability).toBe(0.2);
  expect(observe(m, 'turn', true, table).turn.probability).toBeCloseTo(0.75);
});
it('selects oldest due first and saturates at sixty days until an unsuccessful visit', () => {
  let day = 1;
  const clock = () => new Date(2026, 0, day, 12);
  let r = scheduleFirst(initialReviews(), 'turn', clock);
  day++;
  r = scheduleFirst(r, 'seq', clock);
  day += 3;
  expect(dueConcepts(r, clock)).toEqual(['turn', 'seq']);
  for (const [i, interval] of [7, 21, 60, 60, 2].entries()) {
    const id = String(i);
    r = startReview(r, 'turn', 'turn-' + (i % 2), id, clock);
    r = finishReview(r, id, i < 4, clock).reviews;
    day += interval;
    const end = clock();
    expect(r.schedule.turn?.due).toBe(
      [
        end.getFullYear(),
        String(end.getMonth() + 1).padStart(2, '0'),
        String(end.getDate()).padStart(2, '0'),
      ].join('-'),
    );
    expect(dueConcepts(r, clock)).toContain('turn');
  }
});

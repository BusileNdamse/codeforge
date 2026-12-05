import { concepts, type Concept } from './mastery';
export type Clock = () => Date;
export const intervals = [2, 7, 21, 60] as const;
export function calendarDay(clock: Clock, offset = 0) {
  const d = new Date(clock().getTime());
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}
export interface ReviewSlot {
  due: string;
  stage: number;
  last?: string;
}
export interface ReviewVisit {
  id: string;
  concept: Concept;
  puzzle: string;
  day: string;
  completedDay?: string;
  outcome: 'started' | 'success' | 'failed';
}
export interface Reviews {
  schedule: Partial<Record<Concept, ReviewSlot>>;
  history: ReviewVisit[];
}
export function initialReviews(): Reviews {
  return { schedule: {}, history: [] };
}
export function scheduleFirst(reviews: Reviews, c: Concept, clock: Clock) {
  if (reviews.schedule[c]) return reviews;
  return {
    ...reviews,
    schedule: {
      ...reviews.schedule,
      [c]: { due: calendarDay(clock, 2), stage: 0 },
    },
  };
}
export function dueConcepts(reviews: Reviews, clock: Clock) {
  const day = calendarDay(clock);
  if (reviews.history.filter((v) => v.day === day).length >= 2) return [];
  return concepts
    .filter((c) => {
      const slot = reviews.schedule[c];
      return (
        slot &&
        slot.due <= day &&
        !reviews.history.some((v) => v.day === day && v.concept === c)
      );
    })
    .sort((a, b) =>
      reviews.schedule[a]!.due.localeCompare(reviews.schedule[b]!.due),
    );
}
export function pickPuzzle(reviews: Reviews, c: Concept, ids: string[]) {
  return ids.find((id) => id !== reviews.schedule[c]?.last) ?? ids[0];
}
export function startReview(
  reviews: Reviews,
  c: Concept,
  puzzle: string,
  id: string,
  clock: Clock,
): Reviews {
  if (!dueConcepts(reviews, clock).includes(c))
    throw Error('Review no longer due');
  const slot = reviews.schedule[c]!;
  return {
    schedule: { ...reviews.schedule, [c]: { ...slot, last: puzzle } },
    history: [
      ...reviews.history,
      { id, concept: c, puzzle, day: calendarDay(clock), outcome: 'started' },
    ],
  };
}
export function finishReview(
  reviews: Reviews,
  id: string,
  solved: boolean,
  clock: Clock,
) {
  const visit = reviews.history.find((v) => v.id === id);
  if (!visit || visit.outcome !== 'started') return { reviews, credits: 0 };
  const c = visit.concept;
  const stage = solved ? Math.min(3, reviews.schedule[c]!.stage + 1) : 0;
  const credits =
    solved &&
    !reviews.history.some(
      (v) =>
        v.puzzle === visit.puzzle &&
        (v.completedDay ?? v.day) === calendarDay(clock) &&
        v.outcome === 'success',
    )
      ? 5
      : 0;
  const outcome = solved ? ('success' as const) : ('failed' as const);
  return {
    credits,
    reviews: {
      schedule: {
        ...reviews.schedule,
        [c]: {
          due: calendarDay(clock, intervals[stage]),
          stage,
          last: visit.puzzle,
        },
      },
      history: reviews.history.map((v) =>
        v.id === id ? { ...v, outcome, completedDay: calendarDay(clock) } : v,
      ),
    },
  };
}

import {
  initialMastery,
  initialReviews,
  isMastered,
  observation,
  observe,
  scheduleFirst,
  startReview,
  finishReview,
  type Concept,
  type Clock,
  type Mastery,
  type Reviews,
} from '@codeforge/learning';
import { rewards, type Rewards } from '@codeforge/content';
export interface Episode {
  concepts: Concept[];
  failures: number;
  hints: number;
}
export interface Reflection {
  levelId: string;
  at: number;
  face?: string;
  tricky?: string;
}
export interface LearningData {
  mastery: {
    values: Mastery;
    lastFailedWorld?: Record<string, number>;
    learned: Concept[];
    easier: { levelId: string; at: number }[];
    pending: Record<string, Episode>;
  };
  reviews: Reviews;
  reflections: Reflection[];
}
export function freshLearning(): LearningData {
  return {
    mastery: { values: initialMastery(), learned: [], easier: [], pending: {} },
    reviews: initialReviews(),
    reflections: [],
  };
}
export type LearningAction =
  | {
      type: 'run';
      failedWorld?: number;
      levelId?: string;
      id: string;
      concepts: Concept[];
      solved: boolean;
      hints: number;
    }
  | { type: 'leaveTab'; owner: string }
  | { type: 'leave'; id: string }
  | { type: 'review'; id: string; concept: Concept; puzzle: string }
  | { type: 'easier'; levelId: string }
  | { type: 'reflect'; answer: Omit<Reflection, 'at'> };
export function applyLearning(
  data: LearningData,
  action: LearningAction,
  clock: Clock,
  paid: Rewards = rewards(0, 0, false),
): Rewards {
  const m = data.mastery;
  if (action.type === 'leaveTab') {
    for (const id of Object.keys(m.pending))
      if (id.startsWith(action.owner + ':'))
        applyLearning(data, { type: 'leave', id }, clock);
    return paid;
  }

  if (action.type === 'review') {
    data.reviews = startReview(
      data.reviews,
      action.concept,
      action.puzzle,
      action.id,
      clock,
    );
    return paid;
  }
  if (action.type === 'easier') {
    m.easier = [
      ...m.easier,
      { levelId: action.levelId, at: clock().getTime() },
    ];
    return paid;
  }
  if (action.type === 'reflect') {
    data.reflections = [
      ...data.reflections.filter((r) => r.levelId !== action.answer.levelId),
      { ...action.answer, at: clock().getTime() },
    ];
    return paid;
  }
  const episode =
    m.pending[action.id] ??
    (action.type === 'run'
      ? { concepts: action.concepts, failures: 0, hints: 0 }
      : undefined);
  if (!episode) return paid;
  const solved = action.type === 'run' && action.solved;
  if (action.type === 'run') {
    episode.hints = Math.max(episode.hints, action.hints);
    if (!solved) {
      if (action.levelId && action.failedWorld)
        m.lastFailedWorld = {
          ...m.lastFailedWorld,
          [action.levelId]: action.failedWorld,
        };
      episode.failures++;
      m.pending[action.id] = episode;
      return paid;
    }
  }
  delete m.pending[action.id];
  const correct = observation(solved, episode.failures, episode.hints);
  if (correct !== null)
    for (const c of episode.concepts) {
      m.values = observe(m.values, c, correct);
      if (isMastered(m.values, c))
        data.reviews = scheduleFirst(data.reviews, c, clock);
    }
  if (solved) {
    paid.learned = episode.concepts.filter((c) => !m.learned.includes(c));
    m.learned = [...new Set([...m.learned, ...paid.learned])];
  }
  const result = finishReview(data.reviews, action.id, solved, clock);
  data.reviews = result.reviews;
  paid.credits += result.credits;
  return paid;
}

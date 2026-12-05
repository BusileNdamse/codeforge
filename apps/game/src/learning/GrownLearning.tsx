import { concepts, dueConcepts, calendarDay } from '@codeforge/learning';
import type { LearningData } from '../save/learning';
import { cards } from './conceptCards';
import { writtenDate } from '../lib/writtenDate';
export function GrownLearning({ mastery, reviews, reflections }: LearningData) {
  const due = dueConcepts(reviews, () => new Date());
  return (
    <section>
      <h2>What they've learned</h2>
      <table className="mastery-table">
        <caption>Concept mastery</caption>
        <thead>
          <tr>
            <th>Concept</th>
            <th>Mastery</th>
            <th>Observations</th>
          </tr>
        </thead>
        <tbody>
          {concepts.map((c) => {
            const v = mastery.values[c];
            const label =
              !v.observations || v.probability < 0.35
                ? 'not yet'
                : v.probability < 0.65
                  ? 'learning'
                  : v.probability < 0.85
                    ? 'nearly'
                    : 'mastered';
            return (
              <tr key={c}>
                <th scope="row">{cards[c][0]}</th>
                <td>
                  {label}{' '}
                  <progress
                    aria-label={cards[c][0] + ' mastery'}
                    max={1}
                    value={v.probability}
                  />
                </td>
                <td>{v.observations}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <h3>Reviews due</h3>
      <p>{due.map((c) => cards[c][0]).join(', ') || 'None today'}</p>
      <ul>
        {concepts.flatMap((c) => {
          const slot = reviews.schedule[c];
          if (!slot) return [];
          return (
            <li key={c}>
              {cards[c][0]} · {writtenDate(new Date(slot.due + 'T12:00:00'))}
              {slot.due < calendarDay(() => new Date()) ? ' (due)' : ''}
            </li>
          );
        })}
      </ul>
      <h3>Review history</h3>
      {reviews.history.length ? (
        <ul>
          {reviews.history.map((v) => (
            <li key={v.id}>
              {writtenDate(new Date(v.day + 'T12:00:00'))} · {v.puzzle} ·{' '}
              {v.outcome}
            </li>
          ))}
        </ul>
      ) : (
        <p>No reviews yet</p>
      )}
      <h3>Easier versions used</h3>
      {mastery.easier.length ? (
        <ul>
          {mastery.easier.map((v, i) => (
            <li key={i}>
              {writtenDate(new Date(v.at))} · {v.levelId}
            </li>
          ))}
        </ul>
      ) : (
        <p>No smaller missions yet</p>
      )}
      <h3>Chapter reflections</h3>
      {reflections.length ? (
        <ul>
          {reflections.map((v) => (
            <li key={v.levelId}>
              {v.levelId} · {v.face ?? 'Skipped'}
              {v.tricky && ' · ' + v.tricky}
            </li>
          ))}
        </ul>
      ) : (
        <p>No reflections yet</p>
      )}
    </section>
  );
}

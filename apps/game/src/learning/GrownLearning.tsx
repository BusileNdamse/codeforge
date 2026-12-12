import common from '../i18n/english/Common.json';
import englishCopy from '../i18n/english/GrownLearning.json';
import { display, message } from '../i18n/messages';
import { concepts, dueConcepts, calendarDay } from '@codeforge/learning';
import type { LearningData } from '../save/learning';
import { cards } from './conceptCards';
import { writtenDate } from '../lib/writtenDate';
export function GrownLearning({ mastery, reviews, reflections }: LearningData) {
  const due = dueConcepts(reviews, () => new Date());
  return (
    <section>
      <h2>{message(englishCopy.whatTheyveLearned)}</h2>
      <h3>{message(englishCopy.canDo)}</h3>
      <p>{message(englishCopy.groveSkills)}</p>
      <p>{message(englishCopy.factorySkills)}</p>
      <table className="mastery-table">
        <caption>{message(englishCopy.conceptMastery)}</caption>
        <thead>
          <tr>
            <th>{message(englishCopy.concept)}</th>
            <th>{message(englishCopy.mastery)}</th>
            <th>{message(englishCopy.observations)}</th>
          </tr>
        </thead>
        <tbody>
          {concepts.map((c) => {
            const v = mastery.values[c];
            const label =
              !v.observations || v.probability < 0.35
                ? englishCopy.notYet
                : v.probability < 0.65
                  ? common.learning
                  : v.probability < 0.85
                    ? common.nearly
                    : common.mastered;
            return (
              <tr key={c}>
                <th scope="row">{display(cards[c][0])}</th>
                <td>
                  {display(label)}{' '}
                  <progress
                    aria-label={message(englishCopy.valueMastery, {
                      value: message(cards[c][0]),
                    })}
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
      <h3>{message(englishCopy.reviewsDue)}</h3>
      <p>
        {due.length
          ? due.map((c) => message(cards[c][0])).join(', ')
          : message(englishCopy.noneToday)}
      </p>
      <ul>
        {concepts.flatMap((c) => {
          const slot = reviews.schedule[c];
          if (!slot) return [];
          return (
            <li key={c}>
              {display(cards[c][0])} ·{' '}
              {writtenDate(new Date(slot.due + 'T12:00:00'))}
              {slot.due < calendarDay(() => new Date())
                ? message(englishCopy.due)
                : ''}
            </li>
          );
        })}
      </ul>
      <h3>{message(englishCopy.reviewHistory)}</h3>
      {reviews.history.length ? (
        <ul>
          {reviews.history.map((v) => (
            <li key={v.id}>
              {writtenDate(new Date(v.day + 'T12:00:00'))} · {display(v.puzzle)}{' '}
              · {message(englishCopy[v.outcome])}
            </li>
          ))}
        </ul>
      ) : (
        <p>{message(englishCopy.noReviewsYet)}</p>
      )}
      <h3>{message(englishCopy.easierVersionsUsed)}</h3>
      {mastery.easier.length ? (
        <ul>
          {mastery.easier.map((v, i) => (
            <li key={i}>
              {writtenDate(new Date(v.at))} · {display(v.levelId)}
            </li>
          ))}
        </ul>
      ) : (
        <p>{message(englishCopy.noSmallerMissionsYet)}</p>
      )}
      <h3>{message(englishCopy.chapterReflections)}</h3>
      {reflections.length ? (
        <ul>
          {reflections.map((v) => (
            <li key={v.levelId}>
              {display(v.levelId)} · {display(v.face ?? englishCopy.skipped)}
              {v.tricky && ' · ' + message(v.tricky)}
            </li>
          ))}
        </ul>
      ) : (
        <p>{message(englishCopy.noReflectionsYet)}</p>
      )}
    </section>
  );
}

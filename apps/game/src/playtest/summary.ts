import copy from '../i18n/english/Grown.json';
import { message } from '../i18n/messages';
import type { Saves } from '../save/saves';

export function playerSummary(
  data: Awaited<ReturnType<Saves['results']>>,
  id: string,
) {
  const player = data.profiles.find((p) => p.id === id);
  if (!player) return '';
  const levels = data.progress.filter(
    (row) => row.profileId === id && row.bestStars > 0,
  );
  const ms = data.sessions
    .filter((s) => s.profileId === id)
    .reduce((sum, s) => sum + s.activeMs, 0);
  const header = [
    message(copy.summaryTitle, { nickname: player.nickname }),
    message(copy.stats, {
      levels: levels.length,
      stars: levels.reduce((n, l) => n + l.bestStars, 0),
      time: message(copy.duration, {
        minutes: Math.floor(ms / 60000),
        seconds: Math.floor(ms / 1000) % 60,
      }),
    }),
  ];
  if (player.openedForPlaytest) header.push(message(copy.playtestMarker));
  const chapterAnswers =
    data.reflections.find((row) => row.profileId === id)?.data ?? [];
  const feedback = [
    ...data.feedback
      .filter((f) => f.profileId === id)
      .map((f) => ({
        at: f.at,
        line: message(copy.feedbackRow, {
          level: f.levelId,
          score: f.face,
          comment: f.text,
        }),
      })),
    ...chapterAnswers
      .filter((f) => f.face || f.tricky)
      .map((f) => ({
        at: f.at,
        line: [
          f.levelId,
          f.face && message(f.face),
          f.tricky && message(f.tricky),
        ]
          .filter(Boolean)
          .join(' · '),
      })),
  ]
    .sort((a, b) => b.at - a.at)
    .map((row) => row.line);
  const outcomes = {
    success: copy.completed,
    incomplete: copy.incomplete,
    world_failure: copy.worldFailure,
    runtime_error: copy.runtimeError,
  };
  const attempts = data.attempts
    .filter((a) => a.profileId === id)
    .reverse()
    .sort((a, b) => b.at - a.at)
    .slice(0, 15)
    .map(
      (a) =>
        message(copy.attemptRow, {
          level: a.levelId,
          outcome: message(outcomes[a.outcome]),
          hints: a.hintsUsed ?? message(copy.unknown),
        }) +
        (a.openedForPlaytest ? ' · ' + message(copy.playtestMarker) : '') +
        (a.failedWorld
          ? ' · ' + message(copy.failedWorld, { number: a.failedWorld })
          : '') +
        (a.outcome !== 'success'
          ? ' · ' +
            (a.reason
              ? message(a.reason, { robot: 'Bolt' })
              : message(copy.unknown))
          : ''),
    );
  function render() {
    return [
      ...header,
      message(copy.feedback),
      ...(feedback.length ? feedback : [message(copy.noFeedback)]),
      message(copy.recent),
      ...attempts,
    ].join('\n');
  }
  while (render().length > 2000 && attempts.length > 1) attempts.pop();
  while (render().length > 2000 && feedback.length > 1) feedback.pop();
  return render().slice(0, 2000);
}

import { playerSummary } from './summary';
import englishCopy from '../i18n/english/Grown.json';
import { coverage, languageNames, display, message } from '../i18n/messages';
import { concepts } from '@codeforge/learning';
import { freshLearning } from '../save/learning';
import { GrownLearning } from '../learning/GrownLearning';
import { writtenDate } from '../lib/writtenDate';
import { useEffect, useState } from 'react';
import type { Saves, IndexedDbProgressStore } from '../save/saves';
import { download as saveFile } from '../lib/download';
import { build, buildLabel, writtenFeedbackBuild } from '../lib/build';
import { actionError } from '../lib/actionError';
import './playtest.css';
import type { PlaytestRegion } from '../save/database';
type Results = Awaited<ReturnType<Saves['results']>>;
function Table({
  title,
  columns,
  rows,
  verbatim = [],
}: {
  title: string;
  columns: string[];
  verbatim?: number[];
  rows: (string | number)[][];
}) {
  return (
    <table>
      <caption>{display(title)}</caption>
      <thead>
        <tr>
          {columns.map((c) => (
            <th scope="col" key={c}>
              {display(c)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.length ? (
          rows.map((row, i) => (
            <tr key={i}>
              {row.map((c, j) => (
                <td key={j}>{verbatim.includes(j) ? c : display(c)}</td>
              ))}
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan={columns.length}>
              {message(englishCopy.noEntriesYet)}
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
function download(content: string, ext: 'json' | 'csv', label = '') {
  const type = ext === 'json' ? 'application/json' : 'text/csv;charset=utf-8';
  saveFile(
    new Blob([content], { type }),
    'codeforge-' +
      label +
      build.sha +
      '-built-' +
      writtenDate(new Date(build.date)) +
      '-' +
      writtenDate(new Date()) +
      '-v' +
      build.version +
      '.' +
      ext,
  );
}
function exportResults(data: Results, ext: 'json' | 'csv' | 'mastery') {
  const names = new Map(data.profiles.map((p) => [p.id, p.nickname]));
  if (ext === 'mastery') {
    const rows = [
      [
        'profileId',
        'concept',
        'probability',
        'observations',
        'openedForPlaytest',
      ],
      ...data.profiles.flatMap((p) => {
        const mastery =
          data.mastery.find((row) => row.profileId === p.id)?.data ??
          freshLearning().mastery;
        return concepts.map((c) => [
          p.id,
          c,
          mastery.values[c].probability,
          mastery.values[c].observations,
          !!p.openedForPlaytest,
        ]);
      }),
    ];
    download(rows.map((row) => row.join(',')).join('\r\n'), 'csv', 'mastery-');
    return;
  }
  if (ext === 'json') {
    const feedback = data.feedback.map((note) => ({
      ...note,
      build: writtenFeedbackBuild(note.build),
    }));
    download(JSON.stringify({ build, ...data, feedback }, null, 2), ext);
    return;
  }
  const rows = [
    [
      'version',
      'sha',
      'buildDate',
      'nickname',
      'level',
      'attemptTime',
      'outcome',
      'blocks',
      'hints',
      'failedWorld',
      'openedForPlaytest',
    ],
    ...data.attempts.map((a) => [
      build.version,
      build.sha,
      build.date,
      names.get(a.profileId),
      a.levelId,
      new Date(a.at).toISOString(),
      a.outcome,
      a.size,
      a.hintsUsed,
      a.failedWorld,
      !!a.openedForPlaytest,
    ]),
  ];
  download(
    rows
      .map((row) =>
        row
          .map((c) => '"' + String(c ?? '').replace(/"/g, '""') + '"')
          .join(','),
      )
      .join('\r\n'),
    ext,
  );
}
export default function Grown({
  store,
  back,
  device,
  unlocked,
  unlock,
}: {
  store: IndexedDbProgressStore;
  back: () => void;
  device: () => void;
  unlocked: boolean;
  unlock: () => void;
}) {
  const [[left, right]] = useState(
      () =>
        [
          3 + Math.floor(Math.random() * 7),
          3 + Math.floor(Math.random() * 7),
        ] as const,
    ),
    [value, type] = useState(''),
    [error, fail] = useState(''),
    [data, set] = useState<Results>(),
    [id, select] = useState(store.data.profile.id);
  const [requested, request] = useState<PlaytestRegion>();
  const [busy, setBusy] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');
  const [manual, setManual] = useState(false);
  useEffect(() => {
    if (!unlocked) return;
    let live = true;
    void store.saves
      .results()
      .then((d) => {
        if (live) set(d);
      })
      .catch((e) => fail(actionError(e)));
    return () => {
      live = false;
    };
  }, [unlocked, store]);
  if (!unlocked)
    return (
      <main className="playtest">
        <article>
          <h1>{message(englishCopy.grownUpArea)}</h1>
          <p>{message(englishCopy.askAGrownUpToJoinYou)}</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (Number(value) === left * right) {
                fail('');
                unlock();
              } else fail(englishCopy.tryTheQuestionAgain);
            }}
          >
            <label>
              {message(englishCopy.whatIsLeftRight, {
                left: left,
                right: right,
              })}
              <input
                inputMode="numeric"
                autoComplete="off"
                value={value}
                onChange={(e) => type(e.target.value)}
              />
            </label>
            <button>{message(englishCopy.enterGrownUpArea)}</button>
          </form>
          {error && <p role="alert">{display(error)}</p>}
          <button onClick={back}>{message(englishCopy.back)}</button>
        </article>
      </main>
    );
  const p = data?.profiles.find((v) => v.id === id),
    sessions = data?.sessions.filter((v) => v.profileId === id) ?? [],
    days = new Map<string, number>();
  for (const s of sessions) {
    const day = writtenDate(new Date(s.start));
    days.set(day, (days.get(day) ?? 0) + s.activeMs);
  }
  const duration = (ms: number) =>
    message(englishCopy.duration, {
      minutes: Math.floor(ms / 60000),
      seconds: Math.floor((ms % 60000) / 1000),
    });
  const skills = p?.skills;
  async function save(ext: 'csv' | 'json' | 'mastery') {
    try {
      exportResults(await store.saves.results(), ext);
    } catch (e) {
      fail(actionError(e));
    }
  }
  async function changeRegion(region: PlaytestRegion | null) {
    setBusy(true);
    try {
      await store.setPlaytestRegion(id, region);
      set(await store.saves.results());
      request(undefined);
      setManual(false);
      setCopyStatus('');
    } catch (e) {
      fail(actionError(e));
    } finally {
      setBusy(false);
    }
  }
  function regionName(region: PlaytestRegion) {
    return message(
      region === 'sensor-grove'
        ? englishCopy.sensorGrove
        : englishCopy.loopCanyon,
    );
  }
  async function shareSummary() {
    if (!data) return;
    const text = playerSummary(data, id);
    const copy = async () => {
      if (!navigator.clipboard?.writeText) return false;
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        return false;
      }
    };
    const share = async () => {
      if (!navigator.share) return false;
      try {
        await navigator.share({ text });
        return true;
      } catch {
        return false;
      }
    };
    const [copied, shared] = await Promise.all([copy(), share()]);
    setManual(!copied && !shared);
    setCopyStatus(
      copied
        ? englishCopy.copiedSummary
        : shared
          ? englishCopy.shared
          : englishCopy.manualCopy,
    );
  }
  return (
    <main className="playtest">
      <article>
        <h1>{message(englishCopy.playtestOverview)}</h1>
        <p>
          {message(englishCopy.theRobotNameStaysOnThisDeviceLikeTheNickname)}
        </p>
        <section>
          <h2>{message(englishCopy.translationProgress)}</h2>
          <ul>
            {(['en', 'xh', 'af'] as const).map((l) => (
              <li key={l}>
                {languageNames[l]} ·{' '}
                {Object.entries(coverage[l])
                  .filter(([key]) => key.startsWith('P'))
                  .map(([priority, percent]) => priority + ' ' + percent + '%')
                  .join(' · ')}
              </li>
            ))}
          </ul>
        </section>
        <button onClick={device}>{message(englishCopy.deviceCheck)}</button>
        <button data-destination="map" onClick={back}>
          {message(englishCopy.backToMap)}
        </button>
        {data && (
          <>
            <label>
              {message(englishCopy.player)}{' '}
              <select
                disabled={busy}
                value={id}
                onChange={(e) => {
                  setManual(false);
                  setCopyStatus('');
                  request(undefined);
                  select(e.target.value);
                }}
              >
                {data.profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nickname}
                  </option>
                ))}
              </select>
            </label>
            {p && (
              <section
                className="playtest-shortcut"
                aria-labelledby="shortcut-title"
              >
                <h2 id="shortcut-title">
                  {message(englishCopy.shortcutTitle)}
                </h2>
                {p.playtestRegion && (
                  <p role="status">
                    {message(englishCopy.shortcutActive, {
                      nickname: p.nickname,
                      region: regionName(p.playtestRegion),
                    })}
                  </p>
                )}
                {requested ? (
                  <div role="group" aria-labelledby="shortcut-confirm">
                    <h3 id="shortcut-confirm">
                      {message(englishCopy.shortcutConfirm, {
                        nickname: p.nickname,
                        region: regionName(requested),
                      })}
                    </h3>
                    <p>{message(englishCopy.shortcutExplain)}</p>
                    <p>{message(englishCopy.shortcutHistory)}</p>
                    <button
                      disabled={busy}
                      onClick={() => void changeRegion(requested)}
                    >
                      {message(englishCopy.confirmOpen)}
                    </button>
                    <button disabled={busy} onClick={() => request(undefined)}>
                      {message(englishCopy.shortcutCancel)}
                    </button>
                  </div>
                ) : (
                  <>
                    {(['loop-canyon', 'sensor-grove'] as const).map(
                      (region) => (
                        <button
                          key={region}
                          disabled={busy || p.playtestRegion === region}
                          onClick={() => request(region)}
                        >
                          {regionName(region)}
                        </button>
                      ),
                    )}
                    {p.playtestRegion && (
                      <button
                        disabled={busy}
                        onClick={() => void changeRegion(null)}
                      >
                        {message(englishCopy.undoShortcut)}
                      </button>
                    )}
                  </>
                )}
              </section>
            )}
            <button onClick={() => void shareSummary()}>
              {message(englishCopy.copySummary)}
            </button>
            {copyStatus && <p role="status">{display(copyStatus)}</p>}
            {manual && (
              <textarea
                rows={8}
                readOnly
                aria-label={message(englishCopy.summaryLabel)}
                value={playerSummary(data, id)}
                onFocus={(event) => event.target.select()}
              />
            )}
            <Table
              title={message(englishCopy.activePlayTime)}
              columns={[englishCopy.day, englishCopy.time]}
              rows={[
                [
                  englishCopy.total,
                  duration(sessions.reduce((a, s) => a + s.activeMs, 0)),
                ],
                ...Array.from(days, ([d, ms]) => [d, duration(ms)]),
              ]}
            />
            <Table
              title={message(englishCopy.regions)}
              columns={[
                englishCopy.region,
                englishCopy.levelsSolved,
                englishCopy.stars,
              ]}
              rows={[
                englishCopy.awakeningLab,
                englishCopy.loopCanyon,
                englishCopy.sensorGrove,
              ].map((name, i) => {
                const levels = data.progress.filter(
                  (v) =>
                    v.profileId === id &&
                    v.levelId.startsWith(['lab-', 'can-', 'grove-'][i]!),
                );
                return [
                  name,
                  levels.length,
                  levels.reduce((a, v) => a + v.bestStars, 0),
                ];
              })}
            />
            <Table
              title={message(englishCopy.learning)}
              columns={[englishCopy.activity, englishCopy.result]}
              rows={[
                [
                  englishCopy.hintsUsedInRecordedAttempts,
                  data.attempts
                    .filter((v) => v.profileId === id)
                    .reduce((a, v) => a + (v.hintsUsed ?? 0), 0),
                ],
                [
                  englishCopy.levelsPredictedCorrectly,
                  skills?.predictions?.length ?? 0,
                ],
                [
                  englishCopy.correctPredictionsInRecordedAttempts,
                  data.attempts.filter(
                    (a) => a.profileId === id && a.predictionCorrect,
                  ).length,
                ],
                [englishCopy.bugsCaught, skills?.bugs?.length ?? 0],
                [
                  englishCopy.snackLesson,
                  skills?.lesson
                    ? message(englishCopy.lessonCount, {
                        count: skills.lesson.count,
                        rule: message(
                          skills.lesson.corrected
                            ? englishCopy.corrected
                            : englishCopy.firstRule,
                        ),
                      })
                    : englishCopy.notCompleted,
                ],
              ]}
            />
            <Table
              title={message(englishCopy.skillsChecks)}
              columns={[englishCopy.stage, englishCopy.form, englishCopy.score]}
              rows={data.skillsChecks
                .filter((v) => v.profileId === id)
                .map((q) => [
                  q.stage,
                  q.form,
                  q.answers.filter((a) => a.correct).length +
                    ' / ' +
                    q.answers.length,
                ])}
            />
            <Table
              verbatim={[0, 2]}
              title={message(englishCopy.feedback)}
              columns={[
                englishCopy.level,
                englishCopy.feeling15,
                englishCopy.comment,
              ]}
              rows={data.feedback
                .filter((v) => v.profileId === id)
                .map((f) => [f.levelId, f.face, f.text])}
            />
            <GrownLearning
              mastery={
                data.mastery.find((row) => row.profileId === id)?.data ??
                freshLearning().mastery
              }
              reviews={
                data.reviews.find((row) => row.profileId === id)?.data ??
                freshLearning().reviews
              }
              reflections={
                data.reflections.find((row) => row.profileId === id)?.data ?? []
              }
            />
            <h2>{message(englishCopy.exportResults)}</h2>
            <p>
              {message(
                englishCopy.nicknamesGameProgressAttemptsActiveTimeQuizAnswersAndFee,
              )}
            </p>
            <button onClick={() => void save('json')}>
              {message(englishCopy.exportJSON)}
            </button>
            <button onClick={() => void save('csv')}>
              {message(englishCopy.exportAttemptsCSV)}
            </button>
            <button onClick={() => void save('mastery')}>
              {message(englishCopy.exportMasteryCSV)}
            </button>
            <p>{buildLabel()}</p>
          </>
        )}
        {error && <p role="alert">{display(error)}</p>}
      </article>
    </main>
  );
}

import { coverage, languageNames } from '../i18n/messages';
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
type Results = Awaited<ReturnType<Saves['results']>>;
function Table({
  title,
  columns,
  rows,
}: {
  title: string;
  columns: string[];
  rows: (string | number)[][];
}) {
  return (
    <table>
      <caption>{title}</caption>
      <thead>
        <tr>
          {columns.map((c) => (
            <th scope="col" key={c}>
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.length ? (
          rows.map((row, i) => (
            <tr key={i}>
              {row.map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan={columns.length}>No entries yet</td>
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
      ['profileId', 'concept', 'probability', 'observations'],
      ...data.profiles.flatMap((p) => {
        const mastery =
          data.mastery.find((row) => row.profileId === p.id)?.data ??
          freshLearning().mastery;
        return concepts.map((c) => [
          p.id,
          c,
          mastery.values[c].probability,
          mastery.values[c].observations,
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
          <h1>Grown-up area</h1>
          <p>Ask a grown-up to join you.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (Number(value) === left * right) {
                fail('');
                unlock();
              } else fail('Try the question again.');
            }}
          >
            <label>
              What is {left} × {right}?{' '}
              <input
                inputMode="numeric"
                autoComplete="off"
                value={value}
                onChange={(e) => type(e.target.value)}
              />
            </label>
            <button>Enter grown-up area</button>
          </form>
          {error && <p role="alert">{error}</p>}
          <button onClick={back}>Back</button>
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
    Math.floor(ms / 60000) + ' min ' + Math.floor((ms % 60000) / 1000) + ' sec';
  const skills = p?.skills;
  async function save(ext: 'csv' | 'json' | 'mastery') {
    try {
      exportResults(await store.saves.results(), ext);
    } catch (e) {
      fail(actionError(e));
    }
  }
  return (
    <main className="playtest">
      <article>
        <h1>Playtest overview</h1>
        <p>The robot name stays on this device, like the nickname.</p>
        <section><h2>Translation progress</h2><ul>{(['en','xh','af'] as const).map(l=><li key={l}>{languageNames[l]} · {coverage[l]}%</li>)}</ul></section>
        <button onClick={device}>Device check</button>
        <button onClick={back}>Back to map</button>
        {data && (
          <>
            <label>
              Player{' '}
              <select value={id} onChange={(e) => select(e.target.value)}>
                {data.profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nickname}
                  </option>
                ))}
              </select>
            </label>
            <Table
              title="Active play time"
              columns={['Day', 'Time']}
              rows={[
                [
                  'Total',
                  duration(sessions.reduce((a, s) => a + s.activeMs, 0)),
                ],
                ...Array.from(days, ([d, ms]) => [d, duration(ms)]),
              ]}
            />
            <Table
              title="Regions"
              columns={['Region', 'Levels solved', 'Stars']}
              rows={['Awakening Lab', 'Loop Canyon'].map((name, i) => {
                const levels = data.progress.filter(
                  (v) =>
                    v.profileId === id &&
                    v.levelId.startsWith(i ? 'can-' : 'lab-'),
                );
                return [
                  name,
                  levels.length,
                  levels.reduce((a, v) => a + v.bestStars, 0),
                ];
              })}
            />
            <Table
              title="Learning"
              columns={['Activity', 'Result']}
              rows={[
                [
                  'Hints used in recorded attempts',
                  data.attempts
                    .filter((v) => v.profileId === id)
                    .reduce((a, v) => a + (v.hintsUsed ?? 0), 0),
                ],
                [
                  'Levels predicted correctly',
                  skills?.predictions?.length ?? 0,
                ],
                [
                  'Correct predictions in recorded attempts',
                  data.attempts.filter(
                    (a) => a.profileId === id && a.predictionCorrect,
                  ).length,
                ],
                ['Bugs caught', skills?.bugs?.length ?? 0],
                [
                  'Snack lesson',
                  skills?.lesson
                    ? skills.lesson.count +
                      ' examples · ' +
                      (skills.lesson.corrected ? 'corrected' : 'first rule')
                    : 'Not completed',
                ],
              ]}
            />
            <Table
              title="Skills checks"
              columns={['Stage', 'Form', 'Score']}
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
              title="Feedback"
              columns={['Level', 'Feeling (1–5)', 'Comment']}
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
            <h2>Export results</h2>
            <p>
              Nicknames, game progress, attempts, active time, quiz answers and
              feedback, concept mastery, practice history and chapter
              reflections stay in this browser on this device. You choose
              whether to download and share results for all players.
            </p>
            <button onClick={() => void save('json')}>Export JSON</button>
            <button onClick={() => void save('csv')}>
              Export attempts CSV
            </button>
            <button onClick={() => void save('mastery')}>
              Export mastery CSV
            </button>
            <p>{buildLabel()}</p>
          </>
        )}
        {error && <p role="alert">{error}</p>}
      </article>
    </main>
  );
}

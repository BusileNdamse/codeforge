import { useNarratedAdvance } from '../audio/useNarratedAdvance';
import { LocationTrail, regionName } from '../menu/LocationTrail';
import region from '../i18n/english/Region.json';
import { MadeBadge } from '../blocks/Workbench';
import { arrivalTask } from './goals';
import { models, type Model } from '../world/toyArt';
import type { LevelDefinition, Look } from '@codeforge/content';
import { levelText } from '@codeforge/content';
import { message } from '../i18n/messages';
import copy from '../i18n/english/Play.json';
import { BlockIcon } from '../blocks/BlockIcon';
import { Gremlin } from '../adventure/Glitch';
import { BoltPortrait } from '../world/BoltPortrait';
import { Speaker, SkipReading } from '../audio/Speaker';
import { ShowMe } from './ShowMe';
import { introducedDemo } from './demos';
import { PlayPreferences } from './PlayHeader';
import { useContext, useEffect, useRef, useState } from 'react';
import './mission.css';

type Picture = 'battery' | 'wave' | 'target' | 'box' | 'hole' | 'eye';
export function missionRows(level: LevelDefinition) {
  const { goals, map } = level.world;
  const has = (type: (typeof goals)[number]['type']) =>
    goals.some((g) => g.type === type);
  const rows: { picture: Picture; line: string }[] = [];
  const batteries = map.join('').split('b').length - 1;
  const wave = goals.find((g) => g.type === 'wave');
  if (has('collect_all_batteries'))
    rows.push({
      picture: 'battery',
      line:
        batteries === 2 && !level.variants
          ? copy.two
          : batteries === 1 && !level.variants
            ? copy.one
            : copy.many,
    });
  const reach = goals.find((g) => g.type === 'reach');
  const stripedFinish = arrivalTask(level.world)?.type === 'deliver_all_crates';
  if (has('deliver_all_crates'))
    rows.push({
      picture: 'box',
      line: stripedFinish
        ? copy.finish
        : map.join('').split('c').length > 2
          ? copy.delivery
          : copy.box,
    });
  if (wave)
    rows.push({
      picture: 'wave',
      line: wave.x === undefined ? copy.wave : copy.ring,
    });
  if (reach && !arrivalTask(level.world))
    rows.push({ picture: 'target', line: copy.light });
  if (
    (level.variants ?? [level.world]).some((w) =>
      w.map.some((r) => r.includes('o')),
    )
  )
    rows.push({ picture: 'hole', line: copy.holes });
  if (level.variants && level.variants.length > 1)
    rows.push({
      picture: 'eye',
      line:
        level.variants.length === 2
          ? copy.both
          : message(copy.worlds, { count: level.variants.length }),
    });
  return rows;
}
export function MissionPicture({ kind }: { kind: Picture }) {
  const names: Model[] =
    kind === 'box'
      ? ['box', 'stripes']
      : [
          kind === 'target'
            ? 'light'
            : kind === 'wave'
              ? 'ring'
              : kind === 'eye'
                ? 'light'
                : kind,
        ];
  return (
    <span aria-hidden="true" className={'mission-picture art-' + kind}>
      {kind === 'eye' ? (
        <BlockIcon name="eye" />
      ) : (
        <svg viewBox={names.length === 2 ? '0 0 175 100' : '0 0 100 100'}>
          {names.map((name, index) => (
            <g
              key={name}
              transform={index === 1 ? 'translate(75 0)' : undefined}
            >
              {(
                models[name] as readonly (readonly [
                  string,
                  string,
                  string?,
                  number?,
                ])[]
              ).map(([fill, d, stroke, sw], i) => (
                <path
                  key={i}
                  fill={fill}
                  d={d}
                  stroke={stroke}
                  strokeWidth={sw}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}
            </g>
          ))}
        </svg>
      )}
    </span>
  );
}
export function PatternStrip({ level }: { level: LevelDefinition }) {
  if (!level.pattern) return null;
  return (
    <div className="mission-pattern">
      <strong>
        {message(level.id === 'can-04' ? copy.stair : copy.pattern)}
      </strong>
      <span> = </span>
      {level.pattern.blocks.map((block, i) => (
        <span key={i} role="img" aria-label={message(block.replace(/_/g, ' '))}>
          <BlockIcon name={block} />
        </span>
      ))}
      <b> ×{level.pattern.count}</b>
    </div>
  );
}
export function MissionCard({
  level,
  look,
  start,
  back,
  children,
}: {
  children?: React.ReactNode;
  level: LevelDefinition;
  look?: Look | undefined;
  start: () => void;
  back: () => void;
}) {
  const prefs = useContext(PlayPreferences),
    introduction = introducedDemo(level);
  const [mode, setMode] = useState<'auto' | 'manual' | null>(null);
  const seen = (prefs?.value.seenDemos ?? '').split(',').filter(Boolean);
  const closing = useRef(false);
  async function finishDemo() {
    if (closing.current) return;
    closing.current = true;
    if (introduction && !seen.includes(level.id))
      await prefs?.change({ seenDemos: [...seen, level.id].join(',') });
    closing.current = false;
    setMode(null);
    if (mode === 'auto') start();
  }
  const proceed = useNarratedAdvance(level.id);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => title.current?.focus(), [level.id]);
  const taunt = level.boss || !!level.bugKind;
  const line = taunt
    ? level.boss
      ? level.id === 'lab-boss'
        ? copy.generatorTaunt
        : copy.boss
      : copy.fix
    : levelText(level, level.missionKey)!;
  return (
    <main className="mission-card-page station-page">
      <article className="mission-card">
        <header>
          <button
            onClick={back}
            data-icon-action="back"
            aria-label={message(
              level.kind === 'easier' ? copy.mission : region.map,
            )}
          >
            <BlockIcon name="back" />
            {message(level.kind === 'easier' ? copy.mission : region.map)}
          </button>
          <strong>{message(copy.number, { number: level.order })}</strong>
        </header>
        <LocationTrail
          parent={regionName(level)}
          current={String(level.order)}
          back={back}
          here={() => title.current?.focus()}
        />
        <h1
          ref={title}
          tabIndex={-1}
          data-auto-focus=""
          onBlur={(e) => e.currentTarget.removeAttribute('data-auto-focus')}
        >
          {message(levelText(level, level.titleKey)!)}
        </h1>
        <div className="card-messenger">
          {taunt ? <Gremlin /> : <BoltPortrait look={look} mood="curious" />}
          <p>{message(line)}</p>
          <Speaker text={line} />
          <SkipReading />
        </div>
        <ol>
          {missionRows(level).map((row) => (
            <li key={row.picture}>
              <MissionPicture kind={row.picture} />
              <span>{message(row.line)}</span>
            </li>
          ))}
        </ol>
        {level.notebook && (
          <div
            className="mission-pattern"
            aria-label={message(levelText(level, level.missionKey)!)}
          >
            <MadeBadge name={level.notebook.names[0]!} />
            <b>{level.notebook.names[0]} = </b>
            {level.features.includes('if') && !level.notebook.numbers && (
              <BlockIcon name="eye" />
            )}
            {level.features.includes('while') && (
              <>
                <BlockIcon name="repeat" />
                <BlockIcon name="eye" />
              </>
            )}
            {level.notebook.numbers && <BlockIcon name="repeat" />}
            {level.notebook.chunk.map((a, i) => (
              <BlockIcon key={i} name={a} />
            ))}
            {level.order === 5 || level.order === 8 ? (
              <>
                <MadeBadge name={level.notebook.names[1]!} />
                <b>{level.notebook.names[1]} = </b>
                {(
                  level.notebook.secondChunk ??
                  (['turn_right', 'turn_right'] as const)
                ).map((action, i) => (
                  <BlockIcon key={i} name={action} />
                ))}
              </>
            ) : (
              <b> ×{level.notebook.uses}</b>
            )}
            {level.notebook.numbers && (
              <span>
                <MadeBadge name={level.notebook.names[0]!} />
                {level.notebook.names[0]}{' '}
                <mark>{level.notebook.numbers[0]}</mark>
              </span>
            )}
          </div>
        )}
        {level.pattern && <PatternStrip level={level} />}
        <button
          className="watch-demo"
          onClick={() => proceed(() => setMode('manual'))}
        >
          {message(copy.demo)}
        </button>
        <button
          className="card-start"
          onClick={() =>
            proceed(() => {
              if (introduction && !seen.includes(level.id)) setMode('auto');
              else start();
            })
          }
        >
          {message(copy.start)} <BlockIcon name="forward" />
        </button>
        {mode && (
          <ShowMe
            level={level}
            look={look}
            mode={mode}
            done={() => void finishDemo()}
          />
        )}
        {children}
      </article>
    </main>
  );
}

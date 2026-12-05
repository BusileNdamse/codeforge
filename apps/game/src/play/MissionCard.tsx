import type { LevelDefinition, Look } from '@codeforge/content';
import { levelText } from '@codeforge/content';
import { message } from '../i18n/messages';
import copy from '../i18n/english/Play.json';
import { BlockIcon } from '../blocks/BlockIcon';
import { Gremlin } from '../adventure/Glitch';
import { BoltPortrait } from '../world/BoltPortrait';
import { Speaker } from '../audio/Speaker';
import { useEffect, useRef } from 'react';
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
  const stripedFinish =
    !!reach && has('deliver_all_crates') && map[reach.y]?.[reach.x] === 'P';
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
  if (
    reach &&
    !stripedFinish &&
    !(wave && wave.x === reach.x && wave.y === reach.y)
  )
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
  return (
    <span aria-hidden="true" className={'mission-picture art-' + kind}>
      {kind === 'battery' ? (
        <svg viewBox="0 0 52 32" aria-hidden="true">
          <rect
            x="6"
            y="5"
            width="15"
            height="23"
            rx="4"
            fill="#ffd46e"
            stroke="#20454b"
            strokeWidth="2"
          />
          <path
            d="M11 5V2h5v3m-1 4-4 8h5l-4 7M23 16h9m-4-4 4 4-4 4"
            fill="none"
            stroke="#20454b"
            strokeWidth="2"
          />
          <rect x="35" y="9" width="14" height="15" rx="4" fill="#3b9294" />
          <path d="M38 20h7" stroke="#ffe68e" strokeWidth="3" />
        </svg>
      ) : (
        <BlockIcon name={kind} />
      )}
    </span>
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
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => title.current?.focus(), [level.id]);
  const taunt = level.boss || !!level.bugKind;
  const line = taunt
    ? level.boss
      ? copy.boss
      : copy.fix
    : levelText(level, level.missionKey)!;
  return (
    <main className="mission-card-page station-page">
      <article className="mission-card">
        <header>
          <button
            onClick={back}
            aria-label={message(
              level.kind === 'easier' ? copy.mission : copy.back,
            )}
          >
            <BlockIcon name="back" />
          </button>
          <strong>{message(copy.number, { number: level.order })}</strong>
        </header>
        <h1 ref={title} tabIndex={-1}>
          {message(levelText(level, level.titleKey)!)}
        </h1>
        <div className="card-messenger">
          {taunt ? <Gremlin /> : <BoltPortrait look={look} mood="curious" />}
          <p>{message(line)}</p>
          <Speaker text={line} />
        </div>
        <ol>
          {missionRows(level).map((row) => (
            <li key={row.picture}>
              <MissionPicture kind={row.picture} />
              <span>{message(row.line)}</span>
            </li>
          ))}
        </ol>
        {level.pattern && (
          <div className="mission-pattern">
            <strong>
              {message(level.id === 'can-04' ? copy.stair : copy.pattern)}
            </strong>
            <span> = </span>
            {level.pattern.blocks.map((block, i) => (
              <span
                key={i}
                role="img"
                aria-label={message(block.replace(/_/g, ' '))}
              >
                <BlockIcon name={block} />
              </span>
            ))}
            <b> ×{level.pattern.count}</b>
          </div>
        )}
        <button className="card-start" onClick={start}>
          {message(copy.start)} <BlockIcon name="forward" />
        </button>
        {children}
      </article>
    </main>
  );
}

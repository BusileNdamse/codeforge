import { LocationTrail } from './LocationTrail';
import actionCopy from '../i18n/english/Screens.json';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  levelText,
  type LevelDefinition,
  type Look,
  type Wallet,
} from '@codeforge/content';
import { BlockIcon } from '../blocks/BlockIcon';
import { BoltHello } from '../world/BoltHello';
import { BoltPortrait } from '../world/BoltPortrait';
import { Gremlin } from '../adventure/Glitch';
import { display, message } from '../i18n/messages';
import copy from '../i18n/english/Menu.json';
import reg from '../i18n/english/Region.json';
import build from '../i18n/english/Building.json';
import type { Progress } from '../region/progress';
import { Island } from './Island';
import './maps.css';
export type Destination = 'bay' | 'brain' | 'skills' | 'settings';
export type MapPlace = 'lab' | 'canyon' | 'grove' | 'factory' | 'sky';
export interface Navigation {
  nickname: string;
  look: Look;
  wallet: Wallet;
  stars: number;
  switchPlayer: () => void;
  visit: (destination: Destination) => void;
}
export function Avatar({ look }: { look: Look }) {
  return (
    <span aria-hidden="true" className="map-avatar">
      <BoltPortrait look={look} still />
    </span>
  );
}
export function stopName(level: LevelDefinition, state: string) {
  return message(copy.stop, {
    number: level.order,
    name: display(levelText(level, level.titleKey)),
    state: message(state),
  });
}
export function Stars({ count }: { count: number }) {
  return (
    <span
      className="stop-stars"
      role="img"
      aria-label={message(build.starsOf3Stars, { stars: count })}
    >
      {Array.from({ length: count }, (_, i) => (
        <BlockIcon key={i} name="star" />
      ))}
    </span>
  );
}
export function StopBadge({
  number,
  locked,
  active,
  boss,
  look,
}: {
  number: number;
  locked: boolean;
  active: boolean;
  boss: boolean;
  look?: Look | undefined;
}) {
  return (
    <>
      <b className="stop-number">{number}</b>
      {boss && (
        <span className="stop-lair" aria-hidden="true">
          <Gremlin />
        </span>
      )}
      {locked && (
        <span className="stop-lock">
          <BlockIcon name="lock" />
        </span>
      )}
      {active && look && (
        <span className="stop-bolt">
          <Avatar look={look} />
        </span>
      )}
    </>
  );
}
export function sumStars(progress: Progress) {
  return Object.values(progress).reduce<number>((a, b) => a + (b ?? 0), 0);
}
export function MapKit({
  place,
  title,
  back,
  backName,
  nav,
  number,
  play,
  children,
  extras,
  welcome = false,
}: {
  place: MapPlace;
  title: string;
  back: () => void;
  backName: string;
  nav: Navigation;
  number: number;
  play: () => void;
  children: ReactNode;
  extras?: ReactNode;
  welcome?: boolean;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [place]);
  const viewport = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(document.hidden);
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  useLayoutEffect(() => {
    const stage = viewport.current!;
    const stop = stage.querySelector<HTMLElement>(
      '[data-next=true], [aria-current=location]',
    );
    if (stop) {
      stage.scrollTop +=
        stop.getBoundingClientRect().top -
        stage.getBoundingClientRect().top -
        stage.clientHeight / 2 +
        stop.offsetHeight / 2;
    }
  }, [place, number]);
  return (
    <main
      className={'region atlas map-page atlas-' + place}
      data-hidden={hidden}
    >
      {place !== 'lab' && (
        <div className="atlas-backdrop" aria-hidden="true">
          <Island canyon={place === 'canyon'} />
        </div>
      )}
      <header className="atlas-head">
        <button
          className="round"
          aria-label={backName}
          data-icon-action="back"
          onClick={back}
        >
          <BlockIcon name="back" />
          <span>{backName}</span>
        </button>
        <h1 ref={heading} tabIndex={-1}>
          {title}
        </h1>
        <button
          className="round switch"
          aria-label={message(copy.selectPlayer)}
          aria-describedby="map-player-name"
          onClick={nav.switchPlayer}
        >
          <span className="sr-only" id="map-player-name">
            {nav.nickname}
          </span>
          <Avatar look={nav.look} />
          <span>{message(copy.selectPlayer)}</span>
        </button>
      </header>
      <div className="atlas-bank-wrap">
        {place !== 'sky' && (
          <LocationTrail
            parent={backName}
            current={title}
            back={back}
            here={() => heading.current?.focus()}
          />
        )}
        <div className="atlas-bank">
          <button
            aria-label={message(copy.stars, { count: nav.stars })}
            onClick={() => nav.visit('skills')}
          >
            <BlockIcon name="star" />
            {nav.stars} <span>{message(actionCopy.starTotal)}</span>
          </button>
          <div
            className="wallet-chip"
            role="group"
            aria-label={message(copy.wallet, { ...nav.wallet })}
          >
            <button
              onClick={() => nav.visit('bay')}
              aria-label={message(copy.credits, { count: nav.wallet.credits })}
            >
              <i className="map-coin" />
              {nav.wallet.credits} <span>{message(actionCopy.credits)}</span>
            </button>
            <button
              onClick={() => nav.visit('bay')}
              aria-label={message(copy.crystals, {
                count: nav.wallet.crystals,
              })}
            >
              <i className="map-gem" />
              {nav.wallet.crystals} <span>{message(actionCopy.crystals)}</span>
            </button>
          </div>
        </div>
      </div>
      <div className="atlas-view" ref={viewport} key={place}>
        {children}
      </div>
      <div className="atlas-launch">
        {extras}
        <BoltHello key={place} look={nav.look} welcome={welcome} />
        <button className="map-primary" onClick={play}>
          <BlockIcon name="executing" />
          {message(copy.play, { number })}
        </button>
      </div>
      <nav className="atlas-dock" aria-label={message(copy.dock)}>
        {(
          [
            ['bay', 'bolt', copy.bolt, reg.robotSBay],
            ['brain', 'brain', copy.brain, reg.robotSBrain],
            ['skills', 'notes', copy.notes, copy.notes],
            ['settings', 'gear', copy.settings, copy.settings],
          ] as const
        ).map(([dest, icon, label, accessible]) => (
          <button
            key={dest}
            onClick={() => nav.visit(dest)}
            aria-label={
              message(label) === message(accessible)
                ? undefined
                : message(label) + ' · ' + message(accessible)
            }
          >
            <BlockIcon name={icon} />
            <span>{message(label)}</span>
          </button>
        ))}
      </nav>
    </main>
  );
}

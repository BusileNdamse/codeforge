import { BlockIcon } from '../blocks/BlockIcon';
import { message } from '../i18n/messages';
import copy from '../i18n/english/Menu.json';
import region from '../i18n/english/Region.json';
import factory from '../i18n/english/Factory.json';
import grove from '../i18n/english/Grove.json';
import type { LevelDefinition } from '@codeforge/content';
export function regionName(level: LevelDefinition) {
  return message(
    level.region === 'automation-factory'
      ? factory.title
      : level.region === 'loop-canyon'
        ? region.loopCanyon
        : level.region === 'sensor-grove'
          ? grove.title
          : region.awakeningLab,
  );
}
export function LocationTrail({
  parent,
  current,
  back,
  here,
}: {
  parent: string;
  current: string;
  back: () => void;
  here: () => void;
}) {
  return (
    <nav className="location-trail" aria-label={message(copy.location)}>
      <a
        href="#map"
        onClick={(e) => {
          e.preventDefault();
          back();
        }}
      >
        <BlockIcon name="back" />
        {parent}
      </a>
      <span aria-hidden="true">›</span>
      <a
        href="#here"
        aria-current="page"
        onClick={(e) => {
          e.preventDefault();
          here();
        }}
      >
        <BlockIcon name="executing" />
        {current}
      </a>
    </nav>
  );
}

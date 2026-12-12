import { MadeBadge } from '../blocks/Workbench';
import { useEffect } from 'react';
import { speak } from '../audio/audio';
import { stopReading } from '../audio/narration';
import { BlockIcon } from '../blocks/BlockIcon';
import { message } from '../i18n/messages';
import play from '../i18n/english/Play.json';
import factory from '../i18n/english/Factory.json';
import canyon from '../i18n/english/Railway.json';
import grove from '../i18n/english/Grove.json';
import type { Mistake } from './mistake';

export function mistakeLine(p: Mistake) {
  if (p.sensor) {
    const clues = {
      path_clear: [grove.pathNo, grove.pathYes],
      on_battery: [grove.batteryNo, grove.batteryYes],
      on_crate: [grove.crateNo, grove.crateYes],
      carrying_crate: [grove.handsNo, grove.handsYes],
      at_goal: [grove.goalNo, grove.goalYes],
    };
    const key = p.sensor.command;
    if (key in clues) {
      const pair = clues[key as keyof typeof clues];
      return message(grove.eyeReport, {
        world: p.world,
        clue: message(pair[Number(p.sensor.answer)]!),
      });
    }
  }
  const lines = {
    wrongNumber: factory.wrongNumber,
    fixedCount: factory.fixedCount,
    madeBody: factory.body,
    madeCount: factory.count,
    madePlace: factory.place,
    turn: p.turn === 'turn_right' ? play.rightHand : play.leftHand,
    short: play.shortPath,
    long: play.longPath,
    wall: play.wallStep,
    hole: play.holeStep,
    repeatCount: canyon.countPass,
    repeatBody: canyon.chunkBlocks,
    grab: play.grabHere,
    drop: play.dropHere,
    sensor: play.watch,
    while: play.watch,
  };
  return message(lines[p.kind], { step: p.step, count: p.uses });
}
export function MistakeCard({
  picture,
  retry,
  hints,
}: {
  picture: Mistake;
  retry: () => void;
  hints: () => void;
}) {
  const line = mistakeLine(picture);
  useEffect(() => {
    speak(line, 'curious');
    return stopReading;
  }, [line]);
  return (
    <section
      className="mistake-card"
      data-mistake={picture.kind}
      aria-label={line}
    >
      <strong>
        {picture.blockName && <MadeBadge name={picture.blockName} />}
        {picture.blocks?.map((b, i) => (
          <BlockIcon key={i} name={b === 'move_forward' ? 'move' : b} />
        ))}
        {line}
      </strong>
      <div className="mistake-actions">
        <button onClick={retry}>{message(play.retry)}</button>
        <button onClick={hints}>{message(play.next)}</button>
      </div>
    </section>
  );
}

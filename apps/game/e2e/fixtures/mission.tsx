import { recordings, recordMistake } from './mistake-runs';
import { observe, type MistakeKind } from '../../src/play/mistake';
import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import {
  appearance,
  awakeningLab,
  levelText,
  newCompanion,
  rewards,
} from '@codeforge/content';
import { loopCanyon } from '@codeforge/content/loop-canyon';
import {
  sensorGrove,
  grovePractice,
  groveReviews,
} from '@codeforge/content/sensor-grove';
import {
  automationFactory,
  factoryPractice,
} from '@codeforge/content/automation-factory';
import { practicePuzzles } from '@codeforge/content/practice';
import { createWorld } from '@codeforge/engine';
import { Win } from '../../src/story/Win';
import { MissionCard } from '../../src/play/MissionCard';
import { LevelPlayer } from '../../src/play/LevelPlayer';
import { InstantPlayer } from '../../src/story/InstantPlayer';
import { RoomContext } from '../../src/world/RoomContext';
import { canyonMachine } from '../../src/canyon/machines';
import '@codeforge/ui/tokens.css';
import '../../src/style.css';
import '../../src/story/story.css';
import '../../src/region/region.css';
import '../../src/adventure/payoff.css';
import '../../src/canyon/canyon.css';
import '../../src/grove/grove.css';
const query = new URLSearchParams(location.search);
const levels = [
  ...awakeningLab,
  ...loopCanyon,
  ...sensorGrove,
  ...practicePuzzles,
  ...(query.get('id')?.startsWith('factory-')
    ? [...automationFactory, ...factoryPractice]
    : []),
  ...sensorGrove.map(grovePractice),
  ...groveReviews,
];
const sample = query.get('mistake') as MistakeKind | null;
const recording =
  sample && Object.prototype.hasOwnProperty.call(recordings, sample)
    ? recordMistake(sample)
    : undefined;
const level = levels.find((l) => l.id === query.get('id'))!;
const config = {
  name: levelText(level, level.titleKey)!,
  goal: levelText(level, level.missionKey)!,
  definition: level.world,
  initial: createWorld(level.world),
  source: recording
    ? recording.source
    : query.has('solution')
      ? level.referenceSolution
      : (level.starterSource ?? ''),
};
const look = appearance(newCompanion());
function Fixture() {
  const [coaching, save] = useState(() =>
    recording
      ? observe(undefined, 'previous edit', recording.picture)
      : undefined,
  );
  const [card, show] = useState(true);
  const back = () => show(true);
  if (query.has('win'))
    return (
      <Win
        level={level}
        look={look}
        award={{
          stars: 3,
          efficient: true,
          independent: true,
          paid: rewards(0, 3, level.boss ?? false),
          world: config.initial,
        }}
        next={back}
        retry={back}
        map={back}
      />
    );
  if (query.has('cards'))
    return levels.map((l) => (
      <section key={l.id} data-card-level={l.id}>
        <MissionCard
          level={l}
          look={look}
          back={back}
          start={() => show(false)}
        />
      </section>
    ));
  if (card)
    return (
      <MissionCard
        level={level}
        look={look}
        back={back}
        start={() => show(false)}
      />
    );
  return (
    <RoomContext.Provider
      value={{
        room: level.room,
        lit: false,
        repairStart: null,
        painter: level.region === 'loop-canyon' ? canyonMachine : undefined,
      }}
    >
      <div className="mission-shell">
        {level.ui.mode === 'instant' ? (
          <InstantPlayer
            level={level}
            look={look}
            muted
            onMute={() => {}}
            onBack={back}
            submit={() => Promise.resolve(rewards(0, 0, false))}
            solved={back}
          />
        ) : (
          <LevelPlayer
            mission={level}
            coaching={coaching}
            {...(recording && {
              onAttempt: (run: import('../../src/save/saves').Submission) => {
                save((previous) => observe(previous, run.source!, run.mistake));
                return Promise.resolve(rewards(0, 0, false));
              },
            })}
            look={look}
            level={config}
            options={{
              unlockedCommands: level.commands,
              maxBlocks: level.blockLimit,
            }}
            unlocks={{
              unlockedCommands: level.commands,
              features: level.features,
            }}
            onBack={back}
          />
        )}
      </div>
    </RoomContext.Provider>
  );
}
createRoot(document.getElementById('root')!).render(<Fixture />);

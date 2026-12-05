import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import { worldSchema, createWorld } from '@codeforge/engine';
import { sensorGrove } from '@codeforge/content/sensor-grove';
import { rewards, type LevelDefinition } from '@codeforge/content';
import { LevelPlayer } from '../../src/play/LevelPlayer';
import '../../src/style.css';
import '../../src/story/story.css';
import '../../src/blocks/blocks.css';
import '../../src/grove/grove.css';
import '@codeforge/ui/tokens.css';
const bug = new URLSearchParams(location.search).get('bug');
const path = worldSchema.parse({
  schemaVersion: 1,
  map: ['..'],
  robot: { x: 0, y: 0, facing: 'E' },
  goals: [{ type: 'wave', x: 1, y: 0 }],
  maxActions: 4,
});
const puzzle: LevelDefinition =
  bug === 'branches'
    ? {
        ...sensorGrove[2]!,
        bugKind: 'branches',
        starterSource:
          'turn_left()\nif path_clear():\n    turn_right()\n    turn_right()\n    move()\nelse:\n    move()',
      }
    : {
        ...sensorGrove[3]!,
        world: path,
        variants: [path],
        features: ['while', 'if', 'boolean', 'for'],
        conditionBlocks: ['if', 'ifElse', 'not', 'while'],
        bugKind: bug === 'negation' ? 'negation' : 'whileStop',
        starterSource:
          bug === 'negation'
            ? 'while at_goal():\n    move()\nwave()'
            : 'while path_clear():\n    wave()\nmove()\nwave()',
      };
const config = {
  name: 'Condition check',
  goal: 'Wave on the sign',
  source: puzzle.starterSource!,
  definition: puzzle.world,
  initial: createWorld(puzzle.world),
};
function Fixture() {
  const [code, setCode] = useState(false);
  const [won, win] = useState(false);
  return won ? (
    <h1>Finished</h1>
  ) : (
    <LevelPlayer
      codeAvailable
      codeVisible={code}
      toggleCode={() => setCode(!code)}
      level={config}
      options={{ unlockedCommands: puzzle.commands }}
      unlocks={{ features: puzzle.features, unlockedCommands: puzzle.commands }}
      mission={puzzle}
      onBack={() => {}}
      onAttempt={() => Promise.resolve(rewards(0, 1, false))}
      onSolved={() => win(true)}
    />
  );
}
createRoot(document.getElementById('root')!).render(<Fixture />);

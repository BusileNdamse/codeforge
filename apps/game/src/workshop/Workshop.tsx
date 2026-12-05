import englishCopy from '../i18n/english/Workshop.json';
import { display, message } from '../i18n/messages';
import { BlockIcon } from '../blocks/BlockIcon';
import { useState } from 'react';
import { COMMANDS, type PrepareOptions } from '@codeforge/runner';
import { levels } from './worlds';
import { LevelPlayer } from '../play/LevelPlayer';
const unlocks: PrepareOptions = {
  unlockedCommands: COMMANDS.map((c) => c.name),
  features: ['for', 'while', 'if', 'def', 'variables', 'arithmetic', 'boolean'],
};
export default function Workshop({ onBack }: { onBack: () => void }) {
  const [choice, select] = useState(0);
  return (
    <LevelPlayer
      key={choice}
      level={levels[choice]!}
      options={choice === 0 ? { maxBlocks: 8 } : {}}
      unlocks={unlocks}
      onBack={onBack}
      picker={
        <label className="picker">
          <span>
            <span aria-hidden="true">
              <BlockIcon name="grid" />{' '}
            </span>
            {message(englishCopy.practiceWorld)}
          </span>
          <select
            value={choice}
            onChange={(e) => select(Number(e.target.value))}
          >
            {levels.map((l, i) => (
              <option key={l.name} value={i}>
                {display(l.name)}
              </option>
            ))}
          </select>
        </label>
      }
    />
  );
}

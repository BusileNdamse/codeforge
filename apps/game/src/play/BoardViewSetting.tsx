import { BlockIcon } from '../blocks/BlockIcon';
import labels from '../i18n/english/Screens.json';
import { boardViews, type BoardPreference } from '../save/settings';
import { message } from '../i18n/messages';
import copy from '../i18n/english/Play.json';
export function BoardViewSetting({
  value,
  compact = false,
  change,
}: {
  compact?: boolean;
  value: BoardPreference;
  change: (view: BoardPreference) => void;
}) {
  return (
    <label>
      {compact && <BlockIcon name="grid" />}
      {message(compact ? labels.view : copy.boardView)}
      <select
        aria-label={message(copy.boardView)}
        value={value}
        onChange={(e) => {
          const v = boardViews.find((s) => s === e.target.value);
          if (v) change(v);
        }}
      >
        {boardViews.map((v) => (
          <option key={v} value={v}>
            {message(copy[v])}
          </option>
        ))}
      </select>
    </label>
  );
}

import { boardViews, type BoardPreference } from '../save/settings';
import { message } from '../i18n/messages';
import copy from '../i18n/english/Play.json';
export function BoardViewSetting({
  value,
  change,
}: {
  value: BoardPreference;
  change: (view: BoardPreference) => void;
}) {
  return (
    <label>
      {message(copy.boardView)}
      <select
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

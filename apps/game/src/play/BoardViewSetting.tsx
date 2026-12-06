import { BlockIcon } from '../blocks/BlockIcon';
import labels from '../i18n/english/Screens.json';
import {
  boardViews,
  textSizes,
  type BoardPreference,
  type Settings,
} from '../save/settings';
import { message } from '../i18n/messages';
import copy from '../i18n/english/Play.json';
import prefs from '../i18n/english/Settings.json';

export function BoardViewSetting({
  value,
  change,
}: {
  value: BoardPreference;
  change: (view: BoardPreference) => void;
}) {
  return (
    <fieldset className="picture-choices">
      <legend>
        <BlockIcon name="grid" /> {message(copy.boardView)}
      </legend>
      <div>
        {boardViews.map((v, i) => (
          <button
            type="button"
            key={v}
            data-choice={v}
            aria-pressed={value === v}
            onClick={() => change(v)}
          >
            <BlockIcon name={(['gear', 'grid', 'box'] as const)[i]!} />
            {message(v === 'auto' ? copy.auto : labels[v])}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function TextSizeSetting({
  value,
  change,
}: {
  value: Settings['textSize'];
  change: (size: Settings['textSize']) => void;
}) {
  return (
    <fieldset className="picture-choices">
      <legend>
        <BlockIcon name="sizes" /> {message(prefs.textSize)}
      </legend>
      <div>
        {textSizes.map((size, i) => (
          <button
            type="button"
            key={size}
            data-choice={size}
            aria-pressed={size === value}
            onClick={() => change(size)}
          >
            <b aria-hidden="true" className={'size-sample size-' + size}>
              {message(labels.typeSample)}
            </b>
            {message([prefs.normal, prefs.large, prefs.extraLarge][i]!)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

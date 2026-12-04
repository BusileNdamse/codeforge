import { brainParts } from '@codeforge/content';
import { Island } from '../adventure/Building';
import './canyon.css';
export default function Sky({
  power,
  unlocked,
  enter,
}: {
  power: number;
  unlocked: boolean;
  enter: (canyon: boolean) => void;
}) {
  return (
    <main className="sky-page">
      <header>
        <p>CodeForge</p>
        <h1>Sky map</h1>
      </header>
      <div className="sky-route">
        {brainParts.map(([, region], i) => (
          <button
            key={region}
            aria-disabled={i > 1 || (i === 1 && !unlocked)}
            onClick={() => {
              if (i === 0 || (i === 1 && unlocked)) enter(i === 1);
            }}
          >
            <span className="sky-island">
              <Island canyon={i === 1} />
              {i > 1 && <b>?</b>}
            </span>
            <span>
              <strong>{i === 0 ? 'Forge Lab' : region}</strong>
              <small>
                {i === 0
                  ? 'Lab power · ' + power + ' / 13'
                  : i === 1
                    ? unlocked
                      ? 'Board the airship'
                      : 'Restore the lab generator'
                    : 'Coming later'}
              </small>
            </span>
          </button>
        ))}
      </div>
    </main>
  );
}

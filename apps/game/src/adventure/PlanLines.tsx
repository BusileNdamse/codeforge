import englishCopy from '../i18n/english/PlanLines.json';
import { message } from '../i18n/messages';
import { PlanBlock } from '../blocks/PlanBlock';
export function PlanLines({
  source,
  selected,
  select,
  paired = false,
}: {
  source: string;
  selected: number;
  select: (line: number) => void;
  paired?: boolean;
}) {
  const lines = source.trimEnd().split('\n').filter(Boolean);
  return (
    <section
      className="plan-lines"
      aria-label={message(englishCopy.pythonPlan)}
    >
      <h2>
        {paired
          ? message(englishCopy.blocksAndPython)
          : message(englishCopy.python)}
      </h2>
      {lines.map((line, i) => (
        <div className="line-pair" key={i}>
          {paired && (
            <button aria-pressed={selected === i} onClick={() => select(i)}>
              <PlanBlock line={line} />
            </button>
          )}
          <button aria-pressed={selected === i} onClick={() => select(i)}>
            <small>{i + 1}</small>
            <code>{line}</code>
          </button>
        </div>
      ))}
    </section>
  );
}

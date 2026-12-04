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
    <section className="plan-lines" aria-label="Python plan">
      <h2>{paired ? 'Blocks and Python' : 'Python'}</h2>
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

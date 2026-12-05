import { Speaker } from '../audio/Speaker';
import type { Concept } from '@codeforge/learning';
import { cards } from './conceptCards';
export default function Cards({
  tags,
  title,
}: {
  tags: Concept[];
  title: string;
}) {
  if (!tags.length) return null;
  return (
    <section className="learned-cards">
      <h2>{title}</h2>
      {tags.map((c) => {
        const [name, sentence, blocks, word] = cards[c];
        return (
          <article key={c}><Speaker />
            <h3>{name}</h3>
            <p>{sentence}</p>
            <ol aria-label="Block example">
              {blocks.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ol>
            <p>
              {word === 'loop' ? (
                'Programmers call this a loop.'
              ) : (
                <>
                  Programmer’s word · <strong>{word}</strong>
                </>
              )}
            </p>
          </article>
        );
      })}
    </section>
  );
}

import englishCopy from '../i18n/english/Cards.json';
import { display, message, presentation } from '../i18n/messages';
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
      <h2>{display(title)}</h2>
      {tags.map((c) => {
        const [name, sentence, blocks, word] = cards[c];
        return (
          <article key={c}>
            <Speaker />
            <h3>{display(name)}</h3>
            <p>{display(sentence)}</p>
            <ol aria-label={message(englishCopy.blockExample)}>
              {blocks.map((b, i) => (
                <li key={i}>
                  {display(b)}
                  {presentation().locale !== 'en' && (
                    <code className="command-caption">
                      {(c === 'function.define'
                        ? i === 0
                          ? 'def hop():'
                          : 'hop()'
                        : c === 'function.param'
                          ? i === 0
                            ? 'walk(2)'
                            : 'walk(4)'
                          : b.trim() === 'If the path is clear'
                            ? 'if path_clear():'
                            : b.trim() === 'Else'
                              ? 'else:'
                              : b.trim() === 'While not at the goal'
                                ? 'while not at_goal():'
                                : undefined) ??
                        (b.trim().startsWith('Repeat ')
                          ? 'for i in range(' + b.trim().slice(7) + '):'
                          : b.trim().toLowerCase().replace(/ /g, '_') + '()')}
                    </code>
                  )}
                </li>
              ))}
            </ol>
            <p>
              {word === 'loop' ? (
                message(englishCopy.programmersCallThisALoop)
              ) : (
                <>
                  {message(englishCopy.programmersWord)}
                  <strong>{display(word)}</strong>
                </>
              )}
            </p>
          </article>
        );
      })}
    </section>
  );
}
